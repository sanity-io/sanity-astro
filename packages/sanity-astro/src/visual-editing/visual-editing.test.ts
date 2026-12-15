import {readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {transformWithOxc} from 'vite'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {applyPresentationHistoryUpdate, getPresentationUrl, shouldPublishUrl} from './history'

const astroFilePath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  './visual-editing-reload.astro',
)
const astroSource = readFileSync(astroFilePath, 'utf8')

function extractScripts(source: string): {inlineScript: string; moduleScript: string} {
  const inlineMatch = source.match(/<script define:vars=\{\{[^}]+}}>([\s\S]*?)<\/script>/)
  const moduleMatch = source.match(/<script>([\s\S]*?)<\/script>/)

  if (!inlineMatch?.[1] || !moduleMatch?.[1]) {
    throw new Error(
      'Expected both inline and module <script> blocks in visual-editing-reload.astro',
    )
  }

  return {
    inlineScript: inlineMatch[1],
    moduleScript: moduleMatch[1],
  }
}

const {inlineScript, moduleScript} = extractScripts(astroSource)

type Listener = (event?: any) => void

function createBrowserEnv({
  href = 'http://localhost:4321/movies/alien',
  inIframe = true,
  readyState = 'complete',
  initialCookie = '',
  allowCookieWrite = true,
}: {
  href?: string
  inIframe?: boolean
  readyState?: 'loading' | 'complete'
  initialCookie?: string
  allowCookieWrite?: boolean
} = {}) {
  let currentUrl = new URL(href)
  let cookieJar = initialCookie
  const storage = new Map<string, string>()
  const windowListeners = new Map<string, Set<Listener>>()
  const documentListeners = new Map<string, Set<Listener>>()

  const reload = vi.fn()
  const assign = vi.fn((next: string) => {
    currentUrl = new URL(next, currentUrl.origin)
  })
  const replace = vi.fn((next: string) => {
    currentUrl = new URL(next, currentUrl.origin)
  })
  const back = vi.fn()
  const pushState = vi.fn((_state: unknown, _unused: string, nextUrl?: string | URL | null) => {
    if (nextUrl) {
      currentUrl = new URL(String(nextUrl), currentUrl.origin)
    }
  })
  const replaceState = vi.fn((_state: unknown, _unused: string, nextUrl?: string | URL | null) => {
    if (nextUrl) {
      currentUrl = new URL(String(nextUrl), currentUrl.origin)
    }
  })

  const location = {
    get href() {
      return currentUrl.href
    },
    get origin() {
      return currentUrl.origin
    },
    get protocol() {
      return currentUrl.protocol
    },
    get host() {
      return currentUrl.host
    },
    get pathname() {
      return currentUrl.pathname
    },
    get search() {
      return currentUrl.search
    },
    get hash() {
      return currentUrl.hash
    },
    reload,
    assign,
    replace,
  }

  const sessionStorage = {
    getItem: vi.fn((key: string) => (storage.has(key) ? storage.get(key)! : null)),
    setItem: vi.fn((key: string, value: string) => {
      storage.set(key, String(value))
    }),
    removeItem: vi.fn((key: string) => {
      storage.delete(key)
    }),
  }

  const windowObj: Record<string, any> = {
    location,
    history: {
      pushState,
      replaceState,
      back,
    },
    sessionStorage,
    addEventListener: vi.fn((type: string, listener: Listener) => {
      if (!windowListeners.has(type)) windowListeners.set(type, new Set())
      windowListeners.get(type)!.add(listener)
    }),
    removeEventListener: vi.fn((type: string, listener: Listener) => {
      windowListeners.get(type)?.delete(listener)
    }),
    dispatchWindowEvent(type: string, event?: any) {
      for (const listener of Array.from(windowListeners.get(type) ?? [])) {
        listener(event)
      }
    },
  }

  windowObj.self = windowObj
  windowObj.top = inIframe ? {} : windowObj

  const documentObj = {
    readyState,
    title: 'Alien (1979)',
    get cookie() {
      return cookieJar
    },
    set cookie(value: string) {
      if (allowCookieWrite) {
        cookieJar = value
      }
    },
    addEventListener: vi.fn((type: string, listener: Listener) => {
      if (!documentListeners.has(type)) documentListeners.set(type, new Set())
      documentListeners.get(type)!.add(listener)
    }),
    removeEventListener: vi.fn((type: string, listener: Listener) => {
      documentListeners.get(type)?.delete(listener)
    }),
    dispatchDocumentEvent(type: string, event?: any) {
      for (const listener of Array.from(documentListeners.get(type) ?? [])) {
        listener(event)
      }
    },
  }

  return {
    windowObj,
    documentObj,
    sessionStorage,
    reload,
    assign,
    replace,
    back,
    pushState,
    replaceState,
    setHref(nextHref: string) {
      currentUrl = new URL(nextHref)
    },
    getCookieRaw() {
      return cookieJar
    },
  }
}

function runInlineObserver(
  env: ReturnType<typeof createBrowserEnv>,
  {
    assureTypingInterval = 1200,
    zIndex = 9999,
    keepStegaOnCopy,
  }: {
    assureTypingInterval?: number
    zIndex?: number | string
    keepStegaOnCopy?: boolean
  } = {},
) {
  const runner = new Function(
    'window',
    'document',
    'sessionStorage',
    'assureTypingInterval',
    'zIndex',
    'keepStegaOnCopy',
    inlineScript,
  )
  runner(
    env.windowObj,
    env.documentObj,
    env.sessionStorage,
    assureTypingInterval,
    zIndex,
    keepStegaOnCopy,
  )
}

async function runModuleBridge(
  env: ReturnType<typeof createBrowserEnv>,
  enableVisualEditingMock: (options: Record<string, any>) => () => void,
  {isDev = false}: {isDev?: boolean} = {},
) {
  const transformed = await transformWithOxc(moduleScript, 'visual-editing-module.ts', {
    lang: 'ts',
  })
  const executable = transformed.code
    .replace(/import\.meta\.env\.DEV/g, String(isDev))
    .replace(
      /import\(["']@sanity\/visual-editing\/enable-visual-editing["']\)/g,
      'Promise.resolve({ enableVisualEditing: __deps.enableVisualEditing })',
    )
    .replace(/import\(["']\.\/history\.js["']\)/g, 'Promise.resolve(__deps)')

  const runner = new Function('window', 'document', '__deps', executable)
  runner(env.windowObj, env.documentObj, {
    enableVisualEditing: enableVisualEditingMock,
    applyPresentationHistoryUpdate,
    getPresentationUrl,
    shouldPublishUrl,
  })

  // Flush the Promise.all([...]).then(...) microtask chain
  await Promise.resolve()
  await Promise.resolve()
}

describe('visual-editing inline observer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('dynamically imports enable-visual-editing and history inside the enabled guard without standalone CSS', () => {
    expect(astroSource).toContain('import("@sanity/visual-editing/enable-visual-editing")')
    expect(astroSource).toContain('import("./history.js")')
    expect(astroSource).not.toContain('@sanity/visual-editing-standalone')
    expect(astroSource).not.toContain('styles.css?raw')
  })

  it('exposes config but skips cookies and listeners when not in an iframe', () => {
    const env = createBrowserEnv({
      href: 'http://localhost:4321/movies?perspective=drafts',
      inIframe: false,
    })

    runInlineObserver(env)

    expect(env.windowObj.__sanityVEConfig).toBeDefined()
    expect(env.getCookieRaw()).toBe('')
    expect(env.replaceState).not.toHaveBeenCalled()
    expect(env.windowObj.addEventListener).not.toHaveBeenCalled()
  })

  it('syncs initial URL perspective to a host-isolated cookie and strips query params', () => {
    const env = createBrowserEnv({
      href: 'https://preview.example.com:8443/movies?sanity-preview-perspective=drafts&keep=1#hero',
    })

    runInlineObserver(env)

    expect(env.getCookieRaw()).toBe(
      'sanity-perspective-preview-example-com-8443=drafts; path=/; SameSite=None; Secure; Partitioned',
    )
    expect(env.replaceState).toHaveBeenCalledWith({}, '', '/movies?keep=1#hero')
    expect(env.windowObj.location.href).toBe('https://preview.example.com:8443/movies?keep=1#hero')
  })

  it('keeps URL perspective params and falls back to location.replace when iframe cookies are blocked', () => {
    const env = createBrowserEnv({
      href: 'https://preview.example.com/movies?perspective=drafts',
      allowCookieWrite: false,
    })

    runInlineObserver(env)

    // Initial sync must not strip the param when cookie persistence failed
    expect(env.replaceState).not.toHaveBeenCalled()

    env.windowObj.__sanityVEConfig.syncPerspective(['r1', 'drafts'])
    expect(env.reload).not.toHaveBeenCalled()
    expect(env.replace).toHaveBeenCalledWith(
      'https://preview.example.com/movies?sanity-preview-perspective=r1%2Cdrafts',
    )
  })

  it('switches perspective via postMessage and array payloads only when changed', () => {
    const env = createBrowserEnv({
      href: 'http://localhost:4321/movies',
      initialCookie: 'sanity-perspective-localhost-4321=published',
    })

    runInlineObserver(env)

    // Identical perspective does not reload
    env.windowObj.dispatchWindowEvent('message', {
      data: {type: 'presentation/perspective', data: {perspective: 'published'}},
    })
    expect(env.reload).not.toHaveBeenCalled()

    // Changed perspective updates cookie and reloads
    env.windowObj.__sanityVEConfig.syncPerspective(['r1', 'drafts'])
    expect(env.getCookieRaw()).toContain('sanity-perspective-localhost-4321=r1%2Cdrafts')
    expect(env.reload).toHaveBeenCalledTimes(1)
  })

  it('ignores welcome and reconnect snapshot events without setting flag or reloading', () => {
    const env = createBrowserEnv()
    runInlineObserver(env, {assureTypingInterval: 1200})

    env.windowObj.dispatchWindowEvent('message', {
      data: {type: 'presentation/snapshot-event', data: {event: {type: 'welcome'}}},
    })
    env.windowObj.dispatchWindowEvent('message', {
      data: {type: 'presentation/snapshot-event', data: {event: {type: 'reconnect'}}},
    })

    expect(env.sessionStorage.setItem).not.toHaveBeenCalled()
    vi.advanceTimersByTime(5000)
    expect(env.reload).not.toHaveBeenCalled()
  })

  it('throttles rapid mutation snapshot events into a single bounded reload and arms catch-up', () => {
    const env = createBrowserEnv({href: 'http://localhost:4321/movies/alien'})
    runInlineObserver(env, {assureTypingInterval: 1200})

    env.windowObj.dispatchWindowEvent('message', {
      data: {type: 'presentation/snapshot-event', data: {event: {type: 'mutation'}}},
    })
    expect(env.sessionStorage.setItem).toHaveBeenCalledWith(
      'sanity_sync_needed',
      'http://localhost:4321/movies/alien',
    )

    vi.advanceTimersByTime(800)
    expect(env.reload).not.toHaveBeenCalled()

    // Second keystroke does not reset the bounded timer; it keeps follow-up armed
    env.windowObj.dispatchWindowEvent('message', {
      data: {type: 'presentation/snapshot-event', data: {event: {type: 'mutation'}}},
    })

    vi.advanceTimersByTime(400)
    expect(env.reload).toHaveBeenCalledTimes(1)
    expect(env.sessionStorage.getItem('sanity_sync_needed')).toBe(
      'http://localhost:4321/movies/alien',
    )
  })

  it('arms one post-load catch-up on mutation refresh, preserves in-flight mutations, and terminates cleanly', () => {
    const env = createBrowserEnv({href: 'http://localhost:4321/movies/alien'})
    runInlineObserver(env, {assureTypingInterval: 1200})

    // Phase 1: committed mutation reloads on next turn and arms catch-up flag
    env.windowObj.__sanityVEConfig.onMutationRefresh()
    expect(env.reload).not.toHaveBeenCalled()
    vi.advanceTimersByTime(0)
    expect(env.reload).toHaveBeenCalledTimes(1)
    expect(env.sessionStorage.getItem('sanity_sync_needed')).toBe(
      'http://localhost:4321/movies/alien',
    )

    // Blind window: a trailing mutation while reload is in flight re-arms the flag without reloading twice
    env.sessionStorage.removeItem('sanity_sync_needed')
    env.windowObj.__sanityVEConfig.onMutationRefresh()
    expect(env.reload).toHaveBeenCalledTimes(1)
    expect(env.sessionStorage.getItem('sanity_sync_needed')).toBe(
      'http://localhost:4321/movies/alien',
    )

    // Phase 2: reloaded page consumes flag, fires one catch-up reload, and leaves flag cleared
    const arrived = createBrowserEnv({
      href: 'http://localhost:4321/movies/alien',
      readyState: 'complete',
    })
    arrived.sessionStorage.setItem('sanity_sync_needed', 'http://localhost:4321/movies/alien')
    runInlineObserver(arrived, {assureTypingInterval: 1200})

    vi.advanceTimersByTime(1200)
    expect(arrived.reload).toHaveBeenCalledTimes(1)
    expect(arrived.sessionStorage.getItem('sanity_sync_needed')).toBeNull()
  })

  it('upgrades an active catch-up timer to re-arm follow-up when a new mutation arrives during countdown', () => {
    const env = createBrowserEnv({
      href: 'http://localhost:4321/movies/alien',
      readyState: 'complete',
    })
    env.sessionStorage.setItem('sanity_sync_needed', 'http://localhost:4321/movies/alien')
    runInlineObserver(env, {assureTypingInterval: 1200})

    vi.advanceTimersByTime(400)
    env.windowObj.dispatchWindowEvent('message', {
      data: {type: 'presentation/snapshot-event', data: {event: {type: 'mutation'}}},
    })

    vi.advanceTimersByTime(800)
    expect(env.reload).toHaveBeenCalledTimes(1)
    expect(env.sessionStorage.getItem('sanity_sync_needed')).toBe(
      'http://localhost:4321/movies/alien',
    )
  })

  it('defers manual and zero-interval mutation refreshes to a macrotask so Comlink settles', () => {
    const manualEnv = createBrowserEnv()
    runInlineObserver(manualEnv, {assureTypingInterval: 0})

    manualEnv.windowObj.__sanityVEConfig.triggerImmediateReload()
    expect(manualEnv.reload).not.toHaveBeenCalled()
    vi.advanceTimersByTime(0)
    expect(manualEnv.reload).toHaveBeenCalledTimes(1)

    const mutationEnv = createBrowserEnv()
    runInlineObserver(mutationEnv, {assureTypingInterval: 0})

    mutationEnv.windowObj.__sanityVEConfig.onMutationRefresh()
    expect(mutationEnv.reload).not.toHaveBeenCalled()
    vi.advanceTimersByTime(0)
    expect(mutationEnv.reload).toHaveBeenCalledTimes(1)
  })

  it('reconciles URL-scoped follow-up flag on window.load and ignores flags from other URLs', () => {
    const matchingEnv = createBrowserEnv({
      href: 'http://localhost:4321/movies/alien',
      readyState: 'loading',
    })
    matchingEnv.sessionStorage.setItem('sanity_sync_needed', 'http://localhost:4321/movies/alien')
    runInlineObserver(matchingEnv, {assureTypingInterval: 1200})

    matchingEnv.windowObj.dispatchWindowEvent('load')
    expect(matchingEnv.sessionStorage.removeItem).toHaveBeenCalledWith('sanity_sync_needed')
    vi.advanceTimersByTime(1200)
    expect(matchingEnv.reload).toHaveBeenCalledTimes(1)

    // Mismatched URL (user navigated to another page) clears flag without reloading
    const mismatchedEnv = createBrowserEnv({
      href: 'http://localhost:4321/movies/alien',
      readyState: 'loading',
    })
    mismatchedEnv.sessionStorage.setItem('sanity_sync_needed', 'http://localhost:4321/movies/other')
    runInlineObserver(mismatchedEnv, {assureTypingInterval: 1200})

    mismatchedEnv.windowObj.dispatchWindowEvent('load')
    expect(mismatchedEnv.sessionStorage.removeItem).toHaveBeenCalledWith('sanity_sync_needed')
    vi.advanceTimersByTime(1200)
    expect(mismatchedEnv.reload).not.toHaveBeenCalled()
  })

  it('continues throttling mutations and reloading when sessionStorage throws SecurityError', () => {
    const env = createBrowserEnv({href: 'http://localhost:4321/movies/alien'})
    Object.defineProperty(env.windowObj, 'sessionStorage', {
      get() {
        throw new Error('SecurityError: Access is denied for this document')
      },
    })

    runInlineObserver(env, {assureTypingInterval: 1200})

    expect(() => env.windowObj.dispatchWindowEvent('load')).not.toThrow()

    env.windowObj.dispatchWindowEvent('message', {
      data: {type: 'presentation/snapshot-event', data: {event: {type: 'mutation'}}},
    })

    vi.advanceTimersByTime(1200)
    expect(env.reload).toHaveBeenCalledTimes(1)
  })
})

describe('visual-editing module bridge', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('installs dev-mode $RefreshReg$ and $RefreshSig$ shims before dynamically importing the overlay', async () => {
    const env = createBrowserEnv()
    runInlineObserver(env)

    const enableVisualEditingMock = vi.fn(() => vi.fn())
    await runModuleBridge(env, enableVisualEditingMock, {isDev: true})

    expect(typeof env.windowObj.$RefreshReg$).toBe('function')
    expect(typeof env.windowObj.$RefreshSig$).toBe('function')
    expect(enableVisualEditingMock).toHaveBeenCalledTimes(1)
  })

  it('wires enableVisualEditing refresh, history adapter, and pagehide cleanup', async () => {
    const env = createBrowserEnv({href: 'http://localhost:4321/movies/alien?draft=1#cast'})
    runInlineObserver(env, {assureTypingInterval: 1200, zIndex: 42, keepStegaOnCopy: true})

    const cleanupSpy = vi.fn()
    const enableVisualEditingMock = vi.fn((_options: Record<string, any>) => cleanupSpy)

    await runModuleBridge(env, enableVisualEditingMock)

    expect(enableVisualEditingMock).toHaveBeenCalledTimes(1)
    const options = enableVisualEditingMock.mock.calls[0][0]
    expect(options.zIndex).toBe(42)
    expect(options.keepStegaOnCopy).toBe(true)

    // 1. Refresh callback contract
    await expect(options.refresh({source: 'manual'})).resolves.toBeUndefined()
    expect(env.reload).not.toHaveBeenCalled()
    vi.advanceTimersByTime(0)
    expect(env.reload).toHaveBeenCalledTimes(1)

    expect(options.refresh({source: 'unknown'})).toBe(false)

    // 2. History subscribe & update contract
    const navigateSpy = vi.fn()
    const unsubscribeHistory = options.history.subscribe(navigateSpy)

    expect(navigateSpy).toHaveBeenCalledWith({
      type: 'push',
      title: 'Alien (1979)',
      url: '/movies/alien?draft=1#cast',
    })

    // Duplicate URL is not re-published
    env.windowObj.dispatchWindowEvent('popstate')
    expect(navigateSpy).toHaveBeenCalledTimes(1)

    // Changed URL publishes on popstate
    env.setHref('http://localhost:4321/movies/blade-runner')
    env.windowObj.dispatchWindowEvent('popstate')
    expect(navigateSpy).toHaveBeenLastCalledWith({
      type: 'push',
      title: 'Alien (1979)',
      url: '/movies/blade-runner',
    })

    // History update routes push/replace/pop
    options.history.update({type: 'push', url: '/movies/solaris'})
    expect(env.assign).toHaveBeenCalledWith('/movies/solaris')

    options.history.update({type: 'replace', url: '/movies/stalker'})
    expect(env.replace).toHaveBeenCalledWith('/movies/stalker')

    options.history.update({type: 'pop', url: '/movies/alien'})
    expect(env.back).toHaveBeenCalledTimes(1)

    unsubscribeHistory()
    expect(env.windowObj.removeEventListener).toHaveBeenCalledWith('popstate', expect.any(Function))
    expect(env.windowObj.removeEventListener).toHaveBeenCalledWith(
      'hashchange',
      expect.any(Function),
    )

    // 3. Pagehide tears down enableVisualEditing
    env.windowObj.dispatchWindowEvent('pagehide')
    expect(cleanupSpy).toHaveBeenCalledTimes(1)
  })

  it('forwards mutation refreshes and perspective changes from enableVisualEditing', async () => {
    const mutationEnv = createBrowserEnv({href: 'http://localhost:4321/movies/alien'})
    runInlineObserver(mutationEnv, {assureTypingInterval: 1200})

    const mutationMock = vi.fn((_options: Record<string, any>) => vi.fn())
    await runModuleBridge(mutationEnv, mutationMock)

    await expect(
      mutationMock.mock.calls[0][0].refresh({source: 'mutation'}),
    ).resolves.toBeUndefined()
    vi.advanceTimersByTime(0)
    expect(mutationEnv.reload).toHaveBeenCalledTimes(1)
    expect(mutationEnv.sessionStorage.getItem('sanity_sync_needed')).toBe(
      'http://localhost:4321/movies/alien',
    )

    const perspectiveEnv = createBrowserEnv({
      href: 'http://localhost:4321/movies/alien',
      initialCookie: 'sanity-perspective-localhost-4321=published',
    })
    runInlineObserver(perspectiveEnv)

    const perspectiveMock = vi.fn((_options: Record<string, any>) => vi.fn())
    await runModuleBridge(perspectiveEnv, perspectiveMock)

    perspectiveMock.mock.calls[0][0].onPerspectiveChange('drafts')
    expect(perspectiveEnv.getCookieRaw()).toContain('sanity-perspective-localhost-4321=drafts')
    expect(perspectiveEnv.reload).toHaveBeenCalledTimes(1)
  })

  it('forwards string zIndex and leaves keepStegaOnCopy undefined when omitted', async () => {
    const env = createBrowserEnv()
    runInlineObserver(env, {zIndex: 'var(--overlay-z)'})

    const enableVisualEditingMock = vi.fn((_options: Record<string, any>) => vi.fn())
    await runModuleBridge(env, enableVisualEditingMock)

    const options = enableVisualEditingMock.mock.calls[0][0]
    expect(options.zIndex).toBe('var(--overlay-z)')
    expect(options.keepStegaOnCopy).toBeUndefined()
  })
})
