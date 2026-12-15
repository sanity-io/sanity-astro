import type {ClientPerspective} from '@sanity/client'

interface PerspectiveStore {
  getStore(): ClientPerspective | undefined
  run<T>(store: ClientPerspective, callback: () => T): T
}

interface CryptoBuiltin {
  createHmac(
    algorithm: string,
    key: string,
  ): {update(data: string): {digest(encoding: 'base64url'): string}}
  timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean
}

// Share a single AsyncLocalStorage instance across Vite's SSR module graph
const STORAGE_KEY = Symbol.for('@sanity/astro/perspectiveStorage')
const PREVIEW_SESSION_TTL_MS = 2 * 60 * 60 * 1000
const SAFE_PERSPECTIVE = /^[a-zA-Z0-9,_-]+$/
const textEncoder = new TextEncoder()

function getPerspectiveStorage(): PerspectiveStore | undefined {
  const globalObj = globalThis as Record<PropertyKey, any>
  if (globalObj[STORAGE_KEY]) {
    return globalObj[STORAGE_KEY]
  }

  try {
    const AsyncLocalStorageCtor =
      globalObj.AsyncLocalStorage ??
      globalObj.process?.getBuiltinModule?.('node:async_hooks')?.AsyncLocalStorage
    if (typeof AsyncLocalStorageCtor !== 'function') {
      return undefined
    }

    const store: PerspectiveStore = new AsyncLocalStorageCtor()
    globalObj[STORAGE_KEY] = store
    return store
  } catch {
    return undefined
  }
}

function getNodeCrypto(): CryptoBuiltin | undefined {
  try {
    return (globalThis as Record<PropertyKey, any>).process?.getBuiltinModule?.('node:crypto')
  } catch {
    return undefined
  }
}

function signPreviewSession(secret: string, expiry: number): string | undefined {
  return getNodeCrypto()
    ?.createHmac('sha256', secret)
    .update(`sanity-preview:${expiry}`)
    .digest('base64url')
}

function verifyPreviewSession(secret: string | undefined, token: string | undefined): boolean {
  if (!secret || !token) return false
  const [expiryPart, sig] = token.split('.')
  const expiry = Number(expiryPart)
  if (!Number.isFinite(expiry) || expiry < Date.now() || !sig) return false

  const crypto = getNodeCrypto()
  const expected = signPreviewSession(secret, expiry)
  if (!crypto || !expected) return false

  const a = textEncoder.encode(expected)
  const b = textEncoder.encode(sig)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

function formatPreviewCookies(
  name: string,
  value: string,
  isHttps: boolean,
  options: {httpOnly: boolean; includeUnpartitioned: boolean},
): string[] {
  const base = [`${name}=${encodeURIComponent(value)}`, 'Path=/']
  if (options.httpOnly) base.push('HttpOnly')
  if (!isHttps) return [[...base, 'SameSite=Lax'].join('; ')]
  const crossSite = [...base, 'Secure', 'SameSite=None']
  const partitioned = [...crossSite, 'Partitioned'].join('; ')
  return options.includeUnpartitioned ? [crossSite.join('; '), partitioned] : [partitioned]
}

export function getActivePerspective(): ClientPerspective {
  const store = (globalThis as Record<PropertyKey, any>)[STORAGE_KEY] as
    | PerspectiveStore
    | undefined
  return store?.getStore() ?? 'published'
}

export interface SanityMiddlewareContext {
  isPrerendered?: boolean
  request: Request
  url: URL
  cookies: {
    get(name: string): {value: string} | undefined
  }
}

export async function onRequest(
  context: SanityMiddlewareContext,
  next: () => Promise<Response>,
): Promise<Response> {
  // 1. Short-circuit completely when Visual Editing is disabled so non-editing
  // builds (including Edge adapters) never invoke or bundle AsyncLocalStorage.
  if (import.meta.env.PUBLIC_SANITY_VISUAL_EDITING_ENABLED !== 'true') {
    return next()
  }

  const perspectiveStorage = getPerspectiveStorage()

  if (context.isPrerendered) {
    return perspectiveStorage ? perspectiveStorage.run('published', () => next()) : next()
  }

  if (!perspectiveStorage) {
    throw new Error(
      '[@sanity/astro]: Visual Editing middleware requires AsyncLocalStorage. Enable Node.js compatibility (such as `nodejs_compat`) on your Edge runtime.',
    )
  }

  // 2. Match the browser's exact window.location.host for the cookie name
  const rawHost =
    context.request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    context.request.headers.get('host') ||
    context.url.host
  const hostSlug = rawHost.replace(/[:.]/g, '-')
  const cookieName = `sanity-perspective-${hostSlug}`
  const sessionCookieName = `sanity-preview-session-${hostSlug}`
  const readToken: string | undefined =
    (globalThis as Record<PropertyKey, any>).process?.env?.SANITY_API_READ_TOKEN ||
    import.meta.env.SANITY_API_READ_TOKEN

  // 2b. Verify Presentation Tool's short-lived secret inline and mint an HttpOnly signed session
  if (context.url.searchParams.has('sanity-preview-secret')) {
    if (!readToken) {
      return new Response('Missing SANITY_API_READ_TOKEN', {status: 500})
    }

    const [{validatePreviewUrl}, {sanityClient}] = await Promise.all([
      import('@sanity/preview-url-secret'),
      import('sanity:client'),
    ])
    const {
      isValid,
      redirectTo = '/',
      studioPreviewPerspective,
    } = await validatePreviewUrl(
      sanityClient.withConfig({token: readToken, useCdn: false}),
      context.request.url,
    )

    if (!isValid) {
      return new Response('Invalid preview secret', {status: 401})
    }

    const safeTarget =
      redirectTo.startsWith('/') && redirectTo[1] !== '/' && redirectTo[1] !== '\\'
        ? redirectTo
        : '/'
    const isHttps =
      context.request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() === 'https' ||
      context.url.protocol === 'https:'
    const expiry = Date.now() + PREVIEW_SESSION_TTL_MS
    const sig = signPreviewSession(readToken, expiry)
    if (!sig) {
      return new Response('Preview signing unavailable', {status: 500})
    }

    const initialPerspective =
      typeof studioPreviewPerspective === 'string' &&
      SAFE_PERSPECTIVE.test(studioPreviewPerspective)
        ? studioPreviewPerspective
        : 'drafts'

    const headers = new Headers({
      'Location': safeTarget,
      'Cache-Control': 'private, no-cache, no-store, must-revalidate',
    })
    for (const cookie of [
      // HttpOnly session cookie ships both unpartitioned + CHIPS Partitioned copies over HTTPS
      // so both Presentation's iframe and top-level tabs verify cleanly.
      ...formatPreviewCookies(sessionCookieName, `${expiry}.${sig}`, isHttps, {
        httpOnly: true,
        includeUnpartitioned: true,
      }),
      // Client-mutable perspective cookie uses a single Partitioned copy over HTTPS so
      // visual-editing-reload.astro's document.cookie writes never collide with an unpartitioned twin.
      ...formatPreviewCookies(cookieName, initialPerspective, isHttps, {
        httpOnly: false,
        includeUnpartitioned: false,
      }),
    ]) {
      headers.append('Set-Cookie', cookie)
    }
    return new Response(null, {status: 307, headers})
  }

  // 3. Read perspective from Studio iframe URL param or host-specific cookie
  // only when backed by a verified Studio preview session.
  const hasValidSession = verifyPreviewSession(
    readToken,
    context.cookies.get(sessionCookieName)?.value,
  )
  const urlParam =
    context.url.searchParams.get('sanity-preview-perspective') ||
    context.url.searchParams.get('perspective')
  const cookieVal = context.cookies.get(cookieName)?.value

  const raw = hasValidSession ? urlParam || cookieVal : undefined

  let activePerspective: ClientPerspective = 'published'
  if (raw === 'published' || raw === 'drafts' || raw === 'previewDrafts') {
    activePerspective = raw
  } else if (raw) {
    activePerspective = raw.split(',')
  }

  // 4. Execute request in isolated async context and prevent Edge caching of preview HTML.
  // Mutate headers in-place on standard SSR responses, falling back to a cloned Response
  // only when next() returns immutable headers (such as Response.redirect() or upstream fetch).
  const response = await perspectiveStorage.run(activePerspective, () => next())
  const cacheControl = 'private, no-cache, no-store, must-revalidate'

  try {
    response.headers.set('Cache-Control', cacheControl)
    return response
  } catch {
    const headers = new Headers(response.headers)
    headers.set('Cache-Control', cacheControl)
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  }
}
