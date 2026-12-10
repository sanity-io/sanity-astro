// @vitest-environment jsdom
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {HOST_TAG, install} from './bootstrap.js'

describe('visual-editing sibling mutual-exclusion bulkhead', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    delete (window as unknown as Record<string, unknown>).__sanityVEConfig
  })

  afterEach(() => {
    document.body.innerHTML = ''
    delete (window as unknown as Record<string, unknown>).__sanityVEConfig
  })

  it('keeps main bootstrap completely inert on default pr-reload routes (no host element)', async () => {
    // Simulate HEAD reload sibling inline script having initialized
    ;(window as unknown as Record<string, unknown>).__sanityVEConfig = {enabled: true}

    const load = vi.fn(async () => ({start: vi.fn(() => vi.fn())}))
    const teardown = install({load, document})

    await Promise.resolve()

    expect(load).not.toHaveBeenCalled()
    expect(
      Boolean((window as {__sanityVEConfig?: {enabled?: boolean}}).__sanityVEConfig?.enabled),
    ).toBe(true)

    teardown()
  })

  it('activates main bootstrap and keeps pr-reload inert on explicit in-place routes', async () => {
    // Simulate main in-place sibling inline script + custom host element
    ;(window as unknown as Record<string, unknown>).__sanityVEConfig = {
      acknowledgeRefresh: vi.fn(),
    }
    const host = document.createElement(HOST_TAG)
    host.setAttribute(
      'data-config',
      JSON.stringify({experimental_refreshStrategy: 'in-place', zIndex: 500}),
    )
    document.body.appendChild(host)

    const stop = vi.fn()
    const start = vi.fn(() => stop)
    const load = vi.fn(async () => ({start}))
    const teardown = install({load, document})

    await vi.waitFor(() => {
      expect(start).toHaveBeenCalledTimes(1)
    })

    expect(load).toHaveBeenCalledTimes(1)
    expect(start).toHaveBeenCalledWith(host)
    // Reload module script guards on `config?.enabled`, which remains falsy on in-place routes
    expect(
      Boolean((window as {__sanityVEConfig?: {enabled?: boolean}}).__sanityVEConfig?.enabled),
    ).toBe(false)

    // Verify View Transitions teardown cleanly disposes the in-place client
    document.dispatchEvent(new Event('astro:before-swap'))
    expect(stop).toHaveBeenCalledTimes(1)

    teardown()
  })

  it('mounts neither engine when visual editing is disabled', async () => {
    const load = vi.fn(async () => ({start: vi.fn(() => vi.fn())}))
    const teardown = install({load, document})

    await Promise.resolve()

    expect(load).not.toHaveBeenCalled()
    expect(
      Boolean((window as {__sanityVEConfig?: {enabled?: boolean}}).__sanityVEConfig?.enabled),
    ).toBe(false)

    teardown()
  })
})
