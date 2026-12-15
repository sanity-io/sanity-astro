---
'@sanity/astro': patch
---

Provides default improved `@sanity/astro` abilities (Hardened Reload): assures visual editing characters reliably appear when there are natural short typing pauses, provides auto synced viewing with Studio-selected perspectives, adds edge deploy stability improvements. Continues full presentation stability for visual editing even on complex pages.

- Provides simple switching to experimental alternates, or for use of the `visual-editing-legacy` bypass, should that be required. At present described in the added README-VISUAL-EDITING.md, which will be folded into a revised Readme docs layout.

- Adds Sanity Studio v7 (`^7.0.0`) support including peer dependencies, and update of `@sanity/visual-editing` to `^6.2.1`.

- **For projects using Sanity Studio v7:** Install `sanity@^7.0.0`, `react@^19.3.1`, `react-dom@^19.3.1`, and `styled-components@^6.7.0` on Node.js 22.21 or later, per the [Sanity Studio v7 release notes](https://www.sanity.io/docs/changelog/studio-Ni4yOC4w).

- **For projects using Sanity Studio v5 and v6:** Drop-in upgrade—keep your existing `react`, `react-dom`, and `styled-components` versions.
