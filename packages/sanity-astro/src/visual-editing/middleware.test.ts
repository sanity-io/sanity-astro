import type {ClientPerspective} from '@sanity/client'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {getActivePerspective, onRequest, type SanityMiddlewareContext} from './middleware'

const TEST_TOKEN = 'sk_test_read_token_1234567890'

const {configuredClient, validatePreviewUrlMock, withConfigMock} = vi.hoisted(() => {
  const client = {__configured: true}
  return {
    configuredClient: client,
    validatePreviewUrlMock: vi.fn(),
    withConfigMock: vi.fn(() => client),
  }
})

vi.mock('@sanity/preview-url-secret', () => ({
  validatePreviewUrl: validatePreviewUrlMock,
}))

vi.mock('sanity:client', () => ({
  sanityClient: {
    withConfig: withConfigMock,
  },
}))

function createContext({
  url = 'http://localhost:4321/movies',
  headers = {},
  cookies = {},
  isPrerendered = false,
}: {
  url?: string
  headers?: Record<string, string>
  cookies?: Record<string, string>
  isPrerendered?: boolean
} = {}): SanityMiddlewareContext {
  const parsedUrl = new URL(url)
  const request = new Request(parsedUrl)
  Object.defineProperty(request, 'headers', {
    value: new Headers(headers),
  })

  return {
    isPrerendered,
    request,
    url: parsedUrl,
    cookies: {
      get(name: string) {
        return Object.prototype.hasOwnProperty.call(cookies, name)
          ? {value: cookies[name]!}
          : undefined
      },
    },
  }
}

async function withoutAsyncLocalStorage<T>(run: () => Promise<T>): Promise<T> {
  const storageKey = Symbol.for('@sanity/astro/perspectiveStorage')
  const globalObj = globalThis as Record<PropertyKey, any>
  const previousStore = globalObj[storageKey]
  const previousGlobalAls = globalObj.AsyncLocalStorage
  const previousGetBuiltinModule = globalObj.process?.getBuiltinModule

  delete globalObj[storageKey]
  globalObj.AsyncLocalStorage = undefined
  if (globalObj.process) {
    globalObj.process.getBuiltinModule = undefined
  }

  try {
    return await run()
  } finally {
    if (previousStore !== undefined) {
      globalObj[storageKey] = previousStore
    } else {
      delete globalObj[storageKey]
    }
    globalObj.AsyncLocalStorage = previousGlobalAls
    if (globalObj.process) {
      globalObj.process.getBuiltinModule = previousGetBuiltinModule
    }
  }
}

function parseSetCookies(response: Response): Record<string, string> {
  const parsed: Record<string, string> = {}
  for (const header of response.headers.getSetCookie()) {
    const [pair] = header.split(';')
    if (!pair) continue
    const eq = pair.indexOf('=')
    if (eq === -1) continue
    parsed[pair.slice(0, eq).trim()] = decodeURIComponent(pair.slice(eq + 1).trim())
  }
  return parsed
}

async function mintSessionCookies({
  url = 'http://localhost:4321/',
  headers = {},
  redirectTo = '/',
  studioPreviewPerspective = 'drafts',
}: {
  url?: string
  headers?: Record<string, string>
  redirectTo?: string
  studioPreviewPerspective?: string
} = {}): Promise<{response: Response; cookies: Record<string, string>}> {
  validatePreviewUrlMock.mockResolvedValueOnce({
    isValid: true,
    redirectTo,
    studioPreviewPerspective,
  })
  const enableUrl = new URL(url)
  enableUrl.searchParams.set('sanity-preview-secret', 'valid-secret')

  const response = await onRequest(
    createContext({url: enableUrl.toString(), headers}),
    async () => new Response('should-not-render'),
  )

  return {response, cookies: parseSetCookies(response)}
}

describe('visual-editing middleware', () => {
  beforeEach(() => {
    vi.stubEnv('SANITY_API_READ_TOKEN', TEST_TOKEN)
    validatePreviewUrlMock.mockReset()
    withConfigMock.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('defaults getActivePerspective() to "published" outside a request context', () => {
    expect(getActivePerspective()).toBe('published')
  })

  it('locks perspective to "published" and leaves Cache-Control untouched when visual editing is disabled', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'false')

    let observed: ClientPerspective | undefined
    const response = await onRequest(
      createContext({
        url: 'http://localhost:4321/movies?sanity-preview-perspective=drafts',
        cookies: {'sanity-perspective-localhost-4321': 'drafts'},
      }),
      async () => {
        observed = getActivePerspective()
        return new Response('ok')
      },
    )

    expect(observed).toBe('published')
    expect(response.headers.get('Cache-Control')).toBeNull()
  })

  it('locks perspective to "published" for prerendered routes even when visual editing is enabled', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')

    let observed: ClientPerspective | undefined
    const response = await onRequest(
      createContext({
        url: 'http://localhost:4321/movies?sanity-preview-perspective=drafts',
        isPrerendered: true,
      }),
      async () => {
        observed = getActivePerspective()
        return new Response('ok')
      },
    )

    expect(observed).toBe('published')
    expect(response.headers.get('Cache-Control')).toBeNull()

    // Also passes through cleanly when AsyncLocalStorage is unavailable on prerendered routes
    await withoutAsyncLocalStorage(async () => {
      const staticEdge = await onRequest(
        createContext({url: 'http://localhost:4321/movies', isPrerendered: true}),
        async () => new Response('static-edge'),
      )
      expect(await staticEdge.text()).toBe('static-edge')
    })
  })

  it('defaults to "published" and sets no-store Cache-Control when visual editing is enabled without param or cookie', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')

    let observed: ClientPerspective | undefined
    const response = await onRequest(createContext(), async () => {
      observed = getActivePerspective()
      return new Response('ok')
    })

    expect(observed).toBe('published')
    expect(response.headers.get('Cache-Control')).toBe(
      'private, no-cache, no-store, must-revalidate',
    )
  })

  it('pins unauthenticated requests to "published" even with perspective URL params or unsigned cookies', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')

    let observed: ClientPerspective | undefined
    const response = await onRequest(
      createContext({
        url: 'http://localhost:4321/movies?sanity-preview-perspective=drafts&perspective=previewDrafts',
        cookies: {'sanity-perspective-localhost-4321': 'drafts'},
      }),
      async () => {
        observed = getActivePerspective()
        return new Response('ok')
      },
    )

    expect(observed).toBe('published')
    expect(response.headers.get('Cache-Control')).toBe(
      'private, no-cache, no-store, must-revalidate',
    )
  })

  it('rejects tampered, malformed, expired, rotated-token, and cross-host session cookies', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-14T12:00:00Z'))

    const {cookies} = await mintSessionCookies({url: 'http://localhost:4321/'})
    const validSession = cookies['sanity-preview-session-localhost-4321']!
    const [expiry, sig] = validSession.split('.')
    const tampered = `${expiry}.${sig!.slice(0, -1)}${sig!.endsWith('a') ? 'b' : 'a'}`

    for (const badToken of ['not-a-token', 'abc.def', tampered]) {
      let observed: ClientPerspective | undefined
      await onRequest(
        createContext({
          url: 'http://localhost:4321/movies',
          cookies: {
            'sanity-preview-session-localhost-4321': badToken,
            'sanity-perspective-localhost-4321': 'drafts',
          },
        }),
        async () => {
          observed = getActivePerspective()
          return new Response('ok')
        },
      )
      expect(observed).toBe('published')
    }

    // Cross-host cookie does not authorize another host
    let crossHostObserved: ClientPerspective | undefined
    await onRequest(
      createContext({
        url: 'https://preview.example.com/movies',
        cookies: {
          ...cookies,
          'sanity-perspective-preview-example-com': 'drafts',
        },
      }),
      async () => {
        crossHostObserved = getActivePerspective()
        return new Response('ok')
      },
    )
    expect(crossHostObserved).toBe('published')

    // Expired session cookie reverts to published
    vi.advanceTimersByTime(2 * 60 * 60 * 1000 + 1000)
    let expiredObserved: ClientPerspective | undefined
    await onRequest(createContext({url: 'http://localhost:4321/movies', cookies}), async () => {
      expiredObserved = getActivePerspective()
      return new Response('ok')
    })
    expect(expiredObserved).toBe('published')

    // Rotating SANITY_API_READ_TOKEN invalidates previously minted sessions
    vi.setSystemTime(new Date('2026-12-14T12:05:00Z'))
    vi.stubEnv('SANITY_API_READ_TOKEN', 'sk_rotated_token')
    let rotatedObserved: ClientPerspective | undefined
    await onRequest(createContext({url: 'http://localhost:4321/movies', cookies}), async () => {
      rotatedObserved = getActivePerspective()
      return new Response('ok')
    })
    expect(rotatedObserved).toBe('published')
  })

  it('verifies sanity-preview-secret inline, mints cookies, and guards redirects', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')

    // Missing token -> 500 without calling Sanity
    vi.stubEnv('SANITY_API_READ_TOKEN', '')
    const missingTokenResponse = await onRequest(
      createContext({url: 'http://localhost:4321/?sanity-preview-secret=abc'}),
      async () => new Response('ok'),
    )
    expect(missingTokenResponse.status).toBe(500)
    expect(validatePreviewUrlMock).not.toHaveBeenCalled()

    // Invalid secret -> 401 and no cookies
    vi.stubEnv('SANITY_API_READ_TOKEN', TEST_TOKEN)
    validatePreviewUrlMock.mockResolvedValueOnce({isValid: false})
    const invalidSecretResponse = await onRequest(
      createContext({url: 'http://localhost:4321/?sanity-preview-secret=bad'}),
      async () => new Response('ok'),
    )
    expect(invalidSecretResponse.status).toBe(401)
    expect(invalidSecretResponse.headers.getSetCookie()).toEqual([])
    expect(withConfigMock).toHaveBeenCalledWith({token: TEST_TOKEN, useCdn: false})
    expect(validatePreviewUrlMock).toHaveBeenCalledWith(
      configuredClient,
      'http://localhost:4321/?sanity-preview-secret=bad',
    )

    // Valid secret over HTTP -> 307 with SameSite=Lax cookies
    const {response: httpResponse} = await mintSessionCookies({
      url: 'http://localhost:4321/',
      redirectTo: '/movies/arrival',
      studioPreviewPerspective: 'drafts',
    })
    expect(httpResponse.status).toBe(307)
    expect(httpResponse.headers.get('Location')).toBe('/movies/arrival')
    expect(httpResponse.headers.get('Cache-Control')).toBe(
      'private, no-cache, no-store, must-revalidate',
    )
    const httpCookies = httpResponse.headers.getSetCookie()
    expect(httpCookies).toHaveLength(2)
    expect(httpCookies[0]).toMatch(
      /^sanity-preview-session-localhost-4321=[^;]+; Path=\/; HttpOnly; SameSite=Lax$/,
    )
    expect(httpCookies[1]).toBe('sanity-perspective-localhost-4321=drafts; Path=/; SameSite=Lax')

    // Valid secret behind HTTPS proxy -> paired HttpOnly session cookies + single Partitioned perspective cookie
    const {response: httpsResponse} = await mintSessionCookies({
      url: 'http://127.0.0.1:4321/',
      headers: {
        'x-forwarded-host': 'preview.example.com, internal.proxy',
        'x-forwarded-proto': 'https, http',
      },
      redirectTo: '/movies/arrival',
      studioPreviewPerspective: 'rRelease1,drafts',
    })
    const httpsCookies = httpsResponse.headers.getSetCookie()
    expect(httpsCookies).toHaveLength(3)
    expect(httpsCookies[0]).toContain('sanity-preview-session-preview-example-com=')
    expect(httpsCookies[0]).toContain('HttpOnly; Secure; SameSite=None')
    expect(httpsCookies[0]).not.toContain('Partitioned')
    expect(httpsCookies[1]).toContain('HttpOnly; Secure; SameSite=None; Partitioned')
    expect(httpsCookies[2]).toBe(
      'sanity-perspective-preview-example-com=rRelease1%2Cdrafts; Path=/; Secure; SameSite=None; Partitioned',
    )

    // Open redirect & unsafe perspective sanitization
    for (const badRedirect of ['//evil.example', '/\\evil.example', 'https://evil.example']) {
      const {response: guarded, cookies: guardedCookies} = await mintSessionCookies({
        url: 'http://localhost:4321/',
        redirectTo: badRedirect,
        studioPreviewPerspective: 'drafts; evil=1',
      })
      expect(guarded.headers.get('Location')).toBe('/')
      expect(guardedCookies['sanity-perspective-localhost-4321']).toBe('drafts')
    }
  })

  it('fails closed when node:crypto is unavailable during signing or verification', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')
    const {cookies} = await mintSessionCookies({url: 'http://localhost:4321/'})

    const original = process.getBuiltinModule.bind(process)
    vi.spyOn(process, 'getBuiltinModule').mockImplementation((id: string) =>
      id === 'node:crypto' ? undefined : original(id),
    )

    validatePreviewUrlMock.mockResolvedValueOnce({isValid: true, redirectTo: '/'})
    const signResponse = await onRequest(
      createContext({url: 'http://localhost:4321/?sanity-preview-secret=ok'}),
      async () => new Response('ok'),
    )
    expect(signResponse.status).toBe(500)

    let observed: ClientPerspective | undefined
    await onRequest(createContext({url: 'http://localhost:4321/movies', cookies}), async () => {
      observed = getActivePerspective()
      return new Response('ok')
    })
    expect(observed).toBe('published')
  })

  it('resolves perspective from sanity-preview-perspective or perspective URL params over cookies for verified sessions', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')
    const {cookies} = await mintSessionCookies({url: 'http://localhost:4321/'})

    let firstObserved: ClientPerspective | undefined
    const firstResponse = await onRequest(
      createContext({
        url: 'http://localhost:4321/movies?sanity-preview-perspective=drafts',
        cookies: {
          ...cookies,
          'sanity-perspective-localhost-4321': 'published',
        },
      }),
      async () => {
        firstObserved = getActivePerspective()
        return new Response('ok')
      },
    )

    expect(firstObserved).toBe('drafts')
    expect(firstResponse.headers.get('Cache-Control')).toBe(
      'private, no-cache, no-store, must-revalidate',
    )

    let secondObserved: ClientPerspective | undefined
    await onRequest(
      createContext({
        url: 'http://localhost:4321/movies?perspective=previewDrafts',
        cookies,
      }),
      async () => {
        secondObserved = getActivePerspective()
        return new Response('ok')
      },
    )

    expect(secondObserved).toBe('previewDrafts')
  })

  it('reads the host-isolated cookie across x-forwarded-host, host, and url.host for verified sessions', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')

    const {cookies: forwardedCookies} = await mintSessionCookies({
      url: 'http://127.0.0.1:4321/',
      headers: {
        'x-forwarded-host': 'preview.example.com:8443, internal.proxy',
        'host': 'ignored.example.com',
      },
      studioPreviewPerspective: 'drafts',
    })
    let forwardedObserved: ClientPerspective | undefined
    await onRequest(
      createContext({
        url: 'http://127.0.0.1:4321/movies',
        headers: {
          'x-forwarded-host': 'preview.example.com:8443, internal.proxy',
          'host': 'ignored.example.com',
        },
        cookies: forwardedCookies,
      }),
      async () => {
        forwardedObserved = getActivePerspective()
        return new Response('ok')
      },
    )
    expect(forwardedObserved).toBe('drafts')

    const {cookies: hostHeaderCookies} = await mintSessionCookies({
      url: 'http://127.0.0.1:4321/',
      headers: {host: 'staging.example.com:3000'},
      studioPreviewPerspective: 'previewDrafts',
    })
    let hostHeaderObserved: ClientPerspective | undefined
    await onRequest(
      createContext({
        url: 'http://127.0.0.1:4321/movies',
        headers: {host: 'staging.example.com:3000'},
        cookies: hostHeaderCookies,
      }),
      async () => {
        hostHeaderObserved = getActivePerspective()
        return new Response('ok')
      },
    )
    expect(hostHeaderObserved).toBe('previewDrafts')

    const {cookies: urlHostCookies} = await mintSessionCookies({
      url: 'http://localhost:4321/',
      studioPreviewPerspective: 'drafts',
    })
    let urlHostObserved: ClientPerspective | undefined
    await onRequest(
      createContext({
        url: 'http://localhost:4321/movies',
        cookies: urlHostCookies,
      }),
      async () => {
        urlHostObserved = getActivePerspective()
        return new Response('ok')
      },
    )
    expect(urlHostObserved).toBe('drafts')
  })

  it('parses comma-separated release stacks into a perspective array for verified sessions', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')
    const {cookies} = await mintSessionCookies({
      url: 'http://localhost:4321/',
      studioPreviewPerspective: 'r1,r2,drafts',
    })

    let observed: ClientPerspective | undefined
    await onRequest(
      createContext({
        url: 'http://localhost:4321/movies',
        cookies,
      }),
      async () => {
        observed = getActivePerspective()
        return new Response('ok')
      },
    )

    expect(observed).toEqual(['r1', 'r2', 'drafts'])
  })

  it('isolates concurrent async requests with different perspectives', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')
    const {cookies} = await mintSessionCookies({url: 'http://localhost:4321/'})

    let releaseFirst!: () => void
    const firstWaiting = new Promise<void>((resolve) => {
      releaseFirst = resolve
    })

    const observedFirst: ClientPerspective[] = []
    const observedSecond: ClientPerspective[] = []

    const firstRequest = onRequest(
      createContext({
        url: 'http://localhost:4321/a?sanity-preview-perspective=drafts',
        cookies,
      }),
      async () => {
        observedFirst.push(getActivePerspective())
        await firstWaiting
        observedFirst.push(getActivePerspective())
        return new Response('first')
      },
    )

    const secondRequest = onRequest(
      createContext({
        url: 'http://localhost:4321/b?sanity-preview-perspective=r1,drafts',
        cookies,
      }),
      async () => {
        observedSecond.push(getActivePerspective())
        releaseFirst()
        return new Response('second')
      },
    )

    await Promise.all([firstRequest, secondRequest])

    expect(observedFirst).toEqual(['drafts', 'drafts'])
    expect(observedSecond).toEqual([['r1', 'drafts']])
    expect(getActivePerspective()).toBe('published')
  })

  it('sets no-store Cache-Control even when next() returns immutable headers', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')

    const response = await onRequest(createContext(), async () =>
      Response.redirect('http://localhost:4321/next', 302),
    )

    expect(response.status).toBe(302)
    expect(response.headers.get('Location')).toBe('http://localhost:4321/next')
    expect(response.headers.get('Cache-Control')).toBe(
      'private, no-cache, no-store, must-revalidate',
    )
  })

  it('passes through cleanly on Edge runtimes without AsyncLocalStorage when visual editing is disabled', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'false')

    await withoutAsyncLocalStorage(async () => {
      let observed: ClientPerspective | undefined
      const response = await onRequest(createContext(), async () => {
        observed = getActivePerspective()
        return new Response('edge-ok')
      })

      expect(observed).toBe('published')
      expect(await response.text()).toBe('edge-ok')
    })
  })

  it('throws a clear error when visual editing is enabled on a runtime without AsyncLocalStorage', async () => {
    vi.stubEnv('PUBLIC_SANITY_VISUAL_EDITING_ENABLED', 'true')

    await withoutAsyncLocalStorage(async () => {
      await expect(onRequest(createContext(), async () => new Response('ok'))).rejects.toThrow(
        /AsyncLocalStorage/,
      )
    })
  })
})
