// @vitest-environment node
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

import {describe, expect, it} from 'vitest'

function readRelative(relativePath: string): string {
  return readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8')
}

describe('visual-editing-legacy subpath smoke contract', () => {
  const legacySource = readRelative('./visual-editing-legacy.astro')
  const switchboardSource = readRelative('./visual-editing.astro')
  const barrelSource = readRelative('./index.ts')
  const pkg = JSON.parse(readRelative('../../package.json')) as {
    exports?: Record<string, unknown>
    scripts?: Record<string, string>
  }

  it('exposes ./visual-editing-legacy in package.json and excludes it in check:package', () => {
    expect(pkg.exports?.['./visual-editing-legacy']).toBe(
      './dist/visual-editing/visual-editing-legacy.astro',
    )
    expect(pkg.scripts?.['check:package']).toContain('./visual-editing-legacy')
  })

  it('stays isolated from the main switchboard and barrel exports', () => {
    expect(switchboardSource).not.toContain('visual-editing-legacy')
    expect(barrelSource).not.toContain('visual-editing-legacy')
  })

  it('guards mounting behind its own DOM marker and tears down on navigation', () => {
    expect(legacySource).toContain('data-sanity-ve-engine="legacy"')
    expect(legacySource).toContain('PUBLIC_SANITY_VISUAL_EDITING_ENABLED')
    expect(legacySource).toContain("document.addEventListener('astro:page-load'")
    expect(legacySource).toContain("window.addEventListener('pagehide'")
    expect(legacySource).toContain('dispose?.()')
  })

  it('loads the framework-free entry dynamically without pulling React or the morpher', () => {
    expect(legacySource).toMatch(
      /import\(\s*['"]@sanity\/visual-editing\/enable-visual-editing['"]\s*\)/,
    )
    expect(legacySource).not.toContain('@sanity/visual-editing/react')
    expect(legacySource).not.toContain('./bootstrap')
    expect(legacySource).not.toContain('./client')
    expect(legacySource).not.toContain('./morph')
    expect(legacySource).not.toContain('idiomorph')
  })
})
