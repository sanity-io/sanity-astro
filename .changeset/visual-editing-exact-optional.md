---
'@sanity/astro': patch
---

Fix a type error in `<VisualEditing />` when a project with `exactOptionalPropertyTypes` (on in Astro's `strictest` preset) is type-checked with TypeScript 7.1 and `@astrojs/ts-content-mapper`
