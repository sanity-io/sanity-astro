---
'@sanity/astro': patch
---

Support Sanity Studio v7. The embedded Studio renders `<Studio />` inside a `<Suspense>` boundary, which v7 requires, and the `sanity` peer range accepts `^7.0.0-0`.
