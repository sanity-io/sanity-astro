# @sanity/astro

## 4.1.4

### Patch Changes

- [#563](https://github.com/sanity-io/sanity-astro/pull/563) [`4e8a4fe`](https://github.com/sanity-io/sanity-astro/commit/4e8a4feb85a89b63498d021b19693b8b533ca92e) Thanks [@stipsan](https://github.com/stipsan)! - Require `^6.7.0` of the `styled-components` peer dependency

## 4.1.3

### Patch Changes

- [#557](https://github.com/sanity-io/sanity-astro/pull/557) [`11c819d`](https://github.com/sanity-io/sanity-astro/commit/11c819d94c167c0bfae96960c6e0574edb2b825b) Thanks [@stipsan](https://github.com/stipsan)! - Update `@sanity/visual-editing` to `^6.3.0`, and require `^2.0.7` of the optional `@sanity/visual-editing-standalone` peer dependency

- [#554](https://github.com/sanity-io/sanity-astro/pull/554) [`97eab49`](https://github.com/sanity-io/sanity-astro/commit/97eab49d4ad975973226574debb091d3eb2df290) Thanks [@stipsan](https://github.com/stipsan)! - Require a stable `sanity` 7 release in the peer range (`^7.0.0` instead of `^7.0.0-0`)

- [#549](https://github.com/sanity-io/sanity-astro/pull/549) [`4cf6808`](https://github.com/sanity-io/sanity-astro/commit/4cf680840a3e476cc0619672a691a78a1dbc660c) Thanks [@stipsan](https://github.com/stipsan)! - Support Sanity Studio v7. The embedded Studio renders `<Studio />` inside a `<Suspense>` boundary, which v7 requires.

## 4.1.2

### Patch Changes

- [#550](https://github.com/sanity-io/sanity-astro/pull/550) [`67999e9`](https://github.com/sanity-io/sanity-astro/commit/67999e98f5d77a160b15d1d427162b379dbee16b) Thanks [@stipsan](https://github.com/stipsan)! - Allow `sanity` v7 as a peer dependency

## 4.1.1

### Patch Changes

- [#548](https://github.com/sanity-io/sanity-astro/pull/548) [`4de1c90`](https://github.com/sanity-io/sanity-astro/commit/4de1c9054f6abef2985c52c7fa17d5eabcd2ee94) Thanks [@stipsan](https://github.com/stipsan)! - Allow top-level await when `astro dev` pre-bundles the embedded Studio's dependencies on Vite 6 and older (Astro 5 and older). `@sanity/vision` depends on `@sanity-labs/groq-wasm`, which awaits its WASM at the top level, and esbuild's default `es2020` dev target rejected it, so pre-bundling a `sanity.config` with `visionTool()` failed and left the page's islands unhydrated.

- [#546](https://github.com/sanity-io/sanity-astro/pull/546) [`04e245b`](https://github.com/sanity-io/sanity-astro/commit/04e245bf296a8b31ea11545df479463f19740818) Thanks [@gasparoff](https://github.com/gasparoff)! - Pre-bundle the embedded Studio's dependencies when `astro dev` starts, so the first visit to the Studio no longer triggers a dependency re-optimization and page reload that can leave chunks failing with `504 Outdated Optimize Dep`

## 4.1.0

### Minor Changes

- [#542](https://github.com/sanity-io/sanity-astro/pull/542) [`c7d0df9`](https://github.com/sanity-io/sanity-astro/commit/c7d0df9fb0a99080c3e94e34c8609d7cfb5f971b) Thanks [@stipsan](https://github.com/stipsan)! - Add `<SanityImage>` and `sanityImageService()` for rendering Sanity images through `astro:assets` (Astro 5 or later). `src` takes whole image values (TypeGen types, image objects, asset documents and references, stega-encoded values) as well as CDN URLs. The Studio crop is applied, the CDN crops around the hotspot when the aspect ratio changes, `object-position` follows the hotspot, missing `width` and `height` are inferred without a request, and `placeholder="blur"` uses the asset's LQIP. `@sanity/astro/image` also exports `getSanityImageProps()` for `<Picture>` and `getImage()`, plus `isImageWithAsset`, `InferImageValue` and `InferStrictImageValue`.

## 4.0.0

### Major Changes

- [#503](https://github.com/sanity-io/sanity-astro/pull/503) [`8b96f03`](https://github.com/sanity-io/sanity-astro/commit/8b96f039c09d4c857a1de7a6cb796a80930ad7f9) Thanks [@stipsan](https://github.com/stipsan)! - Publish an ESM-only build. The UMD bundle and the `module` export condition are removed, subpath exports point at `dist/`, and `src/` is no longer included in the package.

### Minor Changes

- [#452](https://github.com/sanity-io/sanity-astro/pull/452) [`b8e1b4b`](https://github.com/sanity-io/sanity-astro/commit/b8e1b4bfe613d498f819c2ea868554c6981d6122) Thanks [@stipsan](https://github.com/stipsan)! - Add an opt-in `experimental_live` option. When set, the integration generates typed live loaders and Zod schemas from your Sanity schema. With the option unset, nothing is extracted or generated. `@sanity/astro/loader` also exports the experimental `createSanityLiveLoader`.

- [#453](https://github.com/sanity-io/sanity-astro/pull/453) [`ca54e0e`](https://github.com/sanity-io/sanity-astro/commit/ca54e0ec9fbf290c211fd0749921e8cfa8f739a8) Thanks [@stipsan](https://github.com/stipsan)! - `<VisualEditing />` now boots `@sanity/visual-editing` from a plain `<script>`, so sites that only use `.astro` components no longer need `@astrojs/react` for Presentation. Set `experimental_refreshStrategy="in-place"` to patch stega text as editors type and morph the page in place instead of reloading it. With the default `'reload'` strategy the page still reloads on every refresh.

- [#538](https://github.com/sanity-io/sanity-astro/pull/538) [`e8da691`](https://github.com/sanity-io/sanity-astro/commit/e8da69143e068dcd9a58419de5194726c07506e0) Thanks [@tolu](https://github.com/tolu)! - Add an opt-in `env` option that reads `projectId` and `dataset` from environment variables when the server runs, so one build can serve several projects or datasets. It applies to `sanityClient` in server code and to the embedded Studio with `browser` history, and requires Astro 5 or later. Sites that don't set `env` are unaffected.

- [#490](https://github.com/sanity-io/sanity-astro/pull/490) [`de670c4`](https://github.com/sanity-io/sanity-astro/commit/de670c4fdc5ce0601324c7636612cea470486e0e) Thanks [@stipsan](https://github.com/stipsan)! - Add an opt-in `visualEditingStandalone` integration option that runs the `<VisualEditing />` overlays on `@sanity/visual-editing-standalone`, a self-contained build with its own React, React DOM and styled-components. Install `@sanity/visual-editing-standalone` next to `@sanity/astro` to use it. Defaults to `false`.

### Patch Changes

- [#453](https://github.com/sanity-io/sanity-astro/pull/453) [`ca54e0e`](https://github.com/sanity-io/sanity-astro/commit/ca54e0ec9fbf290c211fd0749921e8cfa8f739a8) Thanks [@stipsan](https://github.com/stipsan)! - In `astro dev`, only dedupe, alias and pre-bundle React, `styled-components` and `sanity` when the project itself installs them. Packages that only `NODE_PATH` reached, which pnpm's bin shims point at the hidden `node_modules/.pnpm/node_modules` directory, were treated as installed. A project without React of its own could then get the overlays of `<VisualEditing />` built against two copies of React and fail with "Invalid hook call"

- [#452](https://github.com/sanity-io/sanity-astro/pull/452) [`b8e1b4b`](https://github.com/sanity-io/sanity-astro/commit/b8e1b4bfe613d498f819c2ea868554c6981d6122) Thanks [@stipsan](https://github.com/stipsan)! - Generated live-loader Zod schemas accept stega-encoded string literals, such as portable text `style` and `listItem`, and parse them back to the plain literal. Draft Mode no longer fails `getLiveCollection` and `getLiveEntry` on those fields. Prose strings stay encoded.

## 3.6.2

### Patch Changes

- [#502](https://github.com/sanity-io/sanity-astro/pull/502) [`e345d8a`](https://github.com/sanity-io/sanity-astro/commit/e345d8ad65e86dd66203ab730c49a6f32a8779c1) Thanks [@stipsan](https://github.com/stipsan)! - Type the Visual Editing component's refs so they check under `@types/react` 19. No runtime change.

## 3.6.1

### Patch Changes

- [#523](https://github.com/sanity-io/sanity-astro/pull/523) [`9808d22`](https://github.com/sanity-io/sanity-astro/commit/9808d22613d7cebbd6aa9606c47eb22e23f0f851) Thanks [@narration-sd](https://github.com/narration-sd)! - The default preview refresh works again with `experimental_refreshStrategy` set to `'reload'` or `{type: 'reload', followUpDelayMs}`. A Studio mutation or a manual refresh reloads on the next turn, so Presentation can finish its refresh message before the page goes away, and the follow-up reload only runs for a mutation that landed during that reload. An Astro attribute string such as `{type: 'reload', followUpDelayMs: 1200}` is accepted. In `astro dev` on Windows, the Studio module-dedupe aliases resolve package roots that use Windows paths.

## 3.6.0

### Minor Changes

- [#497](https://github.com/sanity-io/sanity-astro/pull/497) [`564fd38`](https://github.com/sanity-io/sanity-astro/commit/564fd38f0d602cc493e186098860304282099935) Thanks [@stipsan](https://github.com/stipsan)! - Add an experimental `sanityLoader` for Astro content collections, exported from the new `@sanity/astro/loader` entrypoint. It feeds a GROQ query into the Content Layer, so `getCollection()` and `getEntry()` work for Sanity documents, skips unchanged entries using a content digest, prunes entries that left the query result, and throws when two documents map to the same entry id

- [#448](https://github.com/sanity-io/sanity-astro/pull/448) [`eaabecc`](https://github.com/sanity-io/sanity-astro/commit/eaabecce0f600c4aa1f8df70fc715c5c151282a9) Thanks [@stipsan](https://github.com/stipsan)! - `VisualEditingComponent` from `@sanity/astro/visual-editing/component` now accepts and forwards every `VisualEditingOptions` prop of `@sanity/visual-editing`, adding `onPerspectiveChange`, `onVariantChange` and the alpha `components` and `plugins` options. The default `history` and `refresh` behavior is unchanged and `portal` stays forced on. The callback parameter types (`HistoryAdapter`, `HistoryAdapterNavigate`, `HistoryRefresh`, `HistoryUpdate`, `OverlayComponentResolver`, `OverlayPluginDefinition`, `SuspiciousStegaReport` and `VisualEditingOptions`) are re-exported from the same subpath, and test files are no longer included in the published package. Thanks [@skezo](https://github.com/skezo) ([#420](https://github.com/sanity-io/sanity-astro/pull/420)).

- [#505](https://github.com/sanity-io/sanity-astro/pull/505) [`1fae0a5`](https://github.com/sanity-io/sanity-astro/commit/1fae0a50b38b64f47d7ba1dd486fc8f81c79ea95) Thanks [@stipsan](https://github.com/stipsan)! - Add an opt-in `clients` option for reading from several Sanity projects or datasets in one Astro site. `sanity:client` keeps exporting `sanityClient` and adds `getClient(name)` and `presentationClient`. When `clients` is set, typed client names are generated for Astro 4.14 and later. Sites that don't set `clients` are unaffected.

- [#514](https://github.com/sanity-io/sanity-astro/pull/514) [`47c6613`](https://github.com/sanity-io/sanity-astro/commit/47c6613eab88251231a30cd988c28a7decc19287) Thanks [@stipsan](https://github.com/stipsan)! - Your `.groq` files can now type your queries for you. With `@sanity/client` 7.28.0 or 8.11.0 and later, `sanityClient.fetch` from `sanity:client` reads the result and params types off a query imported through the experimental [`@sanity-labs/groq-content-mapper`](https://github.com/sanity-labs/groq-content-mapper), so you can stop writing the result type by hand.
  
  Before, you spelled out the type yourself:
  
  ```ts
  import {sanityClient} from 'sanity:client'
  
  const post = await sanityClient.fetch<{title: string | null} | null>(
    `*[_type == "post" && slug.current == $slug][0]{title}`,
    {slug},
  )
  ```
  
  After, the query lives in `post.groq` and brings its types along:
  
  ```ts
  import {sanityClient} from 'sanity:client'
  
  import query from './post.groq' with {type: 'text'}
  
  const post = await sanityClient.fetch(query, {slug})
  //    ^? {title: string | null} | null, and a typo in `slug` is a type error
  ```
  
  The experimental `sanityLoader` gets the same treatment: hand it a `.groq` import as `query`, and `params` are checked and the `id` callback's document is typed, no generic needed. So do the named clients from `getClient(name)` that `typegen.resources` types per project and dataset: a `.groq` import's own types win over the generated registry.
  
  The mapper and the client's support for it are experimental, and the mapper needs TypeScript 7.1. The new "Typing query results" section of the README shows the Astro setup, plus how to type your own `sanityFetch` helpers with `ClientReturn` and `ClientParams` so they keep the inferred types. Plain strings, explicit generics and Sanity TypeGen queries work exactly as before.

- [#450](https://github.com/sanity-io/sanity-astro/pull/450) [`78695fe`](https://github.com/sanity-io/sanity-astro/commit/78695fe7f78a60295047ce09361e6d18f996ee4b) Thanks [@stipsan](https://github.com/stipsan)! - Add an experimental, opt-in `experimental_refreshStrategy` prop to `VisualEditing` and `VisualEditingComponent` that picks how the preview updates when the Studio reports a change. `'reload'`, the default, reloads the page exactly as before. `{type: 'reload', followUpDelayMs: 1200}` reloads once more that many milliseconds after a change-triggered reload, so text typed in the Studio while the page was reloading shows up in the preview. Nothing changes unless you set it.

### Patch Changes

- [#462](https://github.com/sanity-io/sanity-astro/pull/462) [`0b295a5`](https://github.com/sanity-io/sanity-astro/commit/0b295a5a5791817150b0e8ae6b2800002166b5f0) Thanks [@stipsan](https://github.com/stipsan)! - Stop deduping `@sanity/ui` in `astro dev`, so apps that render both the Studio and visual editing no longer load two incompatible `@sanity/ui` versions in the same page

## 3.5.3

### Patch Changes

- [#488](https://github.com/sanity-io/sanity-astro/pull/488) [`ba762b0`](https://github.com/sanity-io/sanity-astro/commit/ba762b0ceda57cc0f9446cd7f000d1589e50d570) Thanks [@stipsan](https://github.com/stipsan)! - Update bundled `serialize-javascript` to v7 [security]

- [#493](https://github.com/sanity-io/sanity-astro/pull/493) [`4cc3228`](https://github.com/sanity-io/sanity-astro/commit/4cc32281407e60a58751c9f36e78c6bb54cb8015) Thanks [@stipsan](https://github.com/stipsan)! - Stop mutating the options object passed to `sanityIntegration`

## 3.5.2

[Compare changes](https://github.com/sanity-io/sanity-astro/compare/v3.5.1...v3.5.2) (2026-10-21)


### Bug Fixes

* **deps:** update dependency @sanity/visual-editing to v6 ([#436](https://github.com/sanity-io/sanity-astro/issues/436)) ([56dc0c3](https://github.com/sanity-io/sanity-astro/commit/56dc0c33fe75fe926ea0036557ba6090f5ac0013))
* remove `lodash/startCase.js` from Vite optimizeDeps candidates ([#449](https://github.com/sanity-io/sanity-astro/issues/449)) ([2b90d83](https://github.com/sanity-io/sanity-astro/commit/2b90d8306a80eff512964a7b9579105a6cb74e82)), closes [#394](https://github.com/sanity-io/sanity-astro/issues/394)

## 3.5.1

[Compare changes](https://github.com/sanity-io/sanity-astro/compare/v3.5.0...v3.5.1) (2026-08-20)


### Bug Fixes

* allow `@sanity/client` v8 ([#433](https://github.com/sanity-io/sanity-astro/issues/433)) ([6470d3c](https://github.com/sanity-io/sanity-astro/commit/6470d3c87c437fa1e1a137a010d774b4b2f521a9))

## [3.5.0](https://github.com/sanity-io/sanity-astro/compare/v3.4.2...v3.5.0) (2026-07-22)


### Features

* expose keepStegaOnCopy and onSuspiciousStega on VisualEditing ([#417](https://github.com/sanity-io/sanity-astro/issues/417)) ([97fd3a4](https://github.com/sanity-io/sanity-astro/commit/97fd3a468f2271cff04ad8556026ee678faefd68))
* forward refresh and history props on VisualEditing ([#401](https://github.com/sanity-io/sanity-astro/issues/401)) ([7341edf](https://github.com/sanity-io/sanity-astro/commit/7341edf0914fa8ec35c59b1ce1f396f60a2216a7))

## [3.4.2](https://github.com/sanity-io/sanity-astro/compare/v3.4.1...v3.4.2) (2026-07-01)


### Bug Fixes

* duplicate React in astro dev ([#406](https://github.com/sanity-io/sanity-astro/issues/406)) ([#411](https://github.com/sanity-io/sanity-astro/issues/411)) ([c322325](https://github.com/sanity-io/sanity-astro/commit/c3223253b83174cc363de8d3ae54bbfdf21be600))

## [3.4.1](https://github.com/sanity-io/sanity-astro/compare/v3.4.0...v3.4.1) (2026-06-09)


### Bug Fixes

* **deps:** make peer dependencies include sanity 6.x ([#403](https://github.com/sanity-io/sanity-astro/issues/403)) ([ce4617e](https://github.com/sanity-io/sanity-astro/commit/ce4617e2bd45c8c157ac78e91bc895f8472812a3))

## [3.4.0](https://github.com/sanity-io/sanity-astro/compare/v3.3.1...v3.4.0) (2026-05-06)


### Features

* Add server-side logging for Sanity client ([#387](https://github.com/sanity-io/sanity-astro/issues/387)) ([733c5af](https://github.com/sanity-io/sanity-astro/commit/733c5af2f2c5be614888f95027dab0d8bff2a45c))
* Add studio chunk-size warning plugin and tests ([#386](https://github.com/sanity-io/sanity-astro/issues/386)) ([25733a8](https://github.com/sanity-io/sanity-astro/commit/25733a84a6970bf9817715806c3bc353c127af46))

## [3.3.1](https://github.com/sanity-io/sanity-astro/compare/v3.3.0...v3.3.1) (2026-03-12)


### Bug Fixes

* Keep presentation browser address in sync with front end ([#379](https://github.com/sanity-io/sanity-astro/issues/379)) ([7a293fe](https://github.com/sanity-io/sanity-astro/commit/7a293feb4dbb76a2d8afcf9ce639fd81a7c20c7a))

## [3.3.0](https://github.com/sanity-io/sanity-astro/compare/v3.2.11...v3.3.0) (2026-03-12)


### Features

* workspaces for embedded studios ([#378](https://github.com/sanity-io/sanity-astro/issues/378)) ([78ee2f8](https://github.com/sanity-io/sanity-astro/commit/78ee2f88abd38f4252c2c9ae7bb33a6970ab0c7c))


### Bug Fixes

* **deps:** add Astro 6 to peer dependency range ([#381](https://github.com/sanity-io/sanity-astro/issues/381)) ([8b4c592](https://github.com/sanity-io/sanity-astro/commit/8b4c592a341f60d5bc4a584504d4960a7aef2ece)), closes [#380](https://github.com/sanity-io/sanity-astro/issues/380)

## [3.2.11](https://github.com/sanity-io/sanity-astro/compare/v3.2.10...v3.2.11) (2025-12-18)


### Bug Fixes

* **deps:** make peer dependencies include sanity 5.x ([#367](https://github.com/sanity-io/sanity-astro/issues/367)) ([ff9d136](https://github.com/sanity-io/sanity-astro/commit/ff9d13643ab3e20dea22817c0c518794bdb5b760))

## [3.2.10](https://github.com/sanity-io/sanity-astro/compare/v3.2.9...v3.2.10) (2025-07-15)


### Bug Fixes

* **deps:** Update dependency @sanity/visual-editing to ^2.15.2 ([#360](https://github.com/sanity-io/sanity-astro/issues/360)) ([4adaa9b](https://github.com/sanity-io/sanity-astro/commit/4adaa9b0db6d50311e8c15065bccb1a6dd7e0baf))
* **deps:** update dependency styled-components to ^6.1.19 ([#359](https://github.com/sanity-io/sanity-astro/issues/359)) ([43bb365](https://github.com/sanity-io/sanity-astro/commit/43bb3653facaed42aa0d9abe12e29f614a520de8))

## [3.2.9](https://github.com/sanity-io/sanity-astro/compare/v3.2.8...v3.2.9) (2025-07-15)


### Bug Fixes

* allow sanity v4 in peer deps ([#357](https://github.com/sanity-io/sanity-astro/issues/357)) ([1215f58](https://github.com/sanity-io/sanity-astro/commit/1215f582aa6c7901411e86a3b4dd3af4d0b48aa0))

## [3.2.8](https://github.com/sanity-io/sanity-astro/compare/v3.2.7...v3.2.8) (2025-07-14)


### Bug Fixes

* **deps:** update dependency @sanity/client to ^7.6.0 ([#353](https://github.com/sanity-io/sanity-astro/issues/353)) ([f73f7b8](https://github.com/sanity-io/sanity-astro/commit/f73f7b84ae89d7889b8f53b7ac1e23c3dffe93ff))

## [3.2.7](https://github.com/sanity-io/sanity-astro/compare/v3.2.6...v3.2.7) (2025-07-14)


### Bug Fixes

* **deps:** update dependency @sanity/client to v7 ([#345](https://github.com/sanity-io/sanity-astro/issues/345)) ([f93bb2b](https://github.com/sanity-io/sanity-astro/commit/f93bb2b271b6bd59a92520c0d29d768d818b2245))
* **deps:** Update dependency @sanity/visual-editing to ^2.14.0 ([#341](https://github.com/sanity-io/sanity-astro/issues/341)) ([c20b296](https://github.com/sanity-io/sanity-astro/commit/c20b29631b97d9160846b44dc8f995cb7f5b8906))
* **deps:** update dependency sanity to ^3.90.0 ([#342](https://github.com/sanity-io/sanity-astro/issues/342)) ([62f8f68](https://github.com/sanity-io/sanity-astro/commit/62f8f684795e31b4fdbc2c5d49a7a4890b1d11ba))

## [3.2.6](https://github.com/sanity-io/sanity-astro/compare/v3.2.5...v3.2.6) (2025-03-03)


### Bug Fixes

* **deps:** update dependency @sanity/client to ^6.28.2 ([#318](https://github.com/sanity-io/sanity-astro/issues/318)) ([499fc40](https://github.com/sanity-io/sanity-astro/commit/499fc40deea4ed32ac04f9ff32b26b864c410576))
* **deps:** Update dependency @sanity/visual-editing to ^2.13.7 ([#317](https://github.com/sanity-io/sanity-astro/issues/317)) ([c3acec9](https://github.com/sanity-io/sanity-astro/commit/c3acec93b6dcd5607a834d399e2faf39095b433e))
* **deps:** update dependency sanity to ^3.77.2 ([#319](https://github.com/sanity-io/sanity-astro/issues/319)) ([a8ca00d](https://github.com/sanity-io/sanity-astro/commit/a8ca00dd19d438828b7e10f6231773908013d553))

## [3.2.5](https://github.com/sanity-io/sanity-astro/compare/v3.2.4...v3.2.5) (2025-02-18)


### Bug Fixes

* make styled-components a peer ([#310](https://github.com/sanity-io/sanity-astro/issues/310)) ([f5cbec0](https://github.com/sanity-io/sanity-astro/commit/f5cbec0d2966afd893087b8f681a29aeec31a8e9))

## [3.2.4](https://github.com/sanity-io/sanity-astro/compare/v3.2.3...v3.2.4) (2025-02-18)


### Bug Fixes

* optimize `shallowequal` instead of `styled-components` ([e8684ae](https://github.com/sanity-io/sanity-astro/commit/e8684ae3c6b4734f547b6d6451547c195e087d15))

## [3.2.3](https://github.com/sanity-io/sanity-astro/compare/v3.2.2...v3.2.3) (2025-02-18)


### Bug Fixes

* **deps:** update dependency @sanity/visual-editing to ^2.13.4 ([#304](https://github.com/sanity-io/sanity-astro/issues/304)) ([462ed73](https://github.com/sanity-io/sanity-astro/commit/462ed738c17df445fa637f63f536316b0479a1eb))
* **deps:** update dependency sanity to ^3.76.1 ([#306](https://github.com/sanity-io/sanity-astro/issues/306)) ([95e2705](https://github.com/sanity-io/sanity-astro/commit/95e2705489af3f4f76c2a590d82acb201cee5557))
* make visual editing a direct dependency ([#308](https://github.com/sanity-io/sanity-astro/issues/308)) ([0ccae9f](https://github.com/sanity-io/sanity-astro/commit/0ccae9f44677b2d763cdbf4e094de9354c52f8fd))

## [3.2.2](https://github.com/sanity-io/sanity-astro/compare/v3.2.1...v3.2.2) (2025-02-18)


### Bug Fixes

* configure vite to optimize deps ([#301](https://github.com/sanity-io/sanity-astro/issues/301)) ([4d03ebf](https://github.com/sanity-io/sanity-astro/commit/4d03ebf0f774a5b578dd44ee0a055303948271db))
* **deps:** update dependency @sanity/client to ^6.28.0 ([#293](https://github.com/sanity-io/sanity-astro/issues/293)) ([9cdb8a5](https://github.com/sanity-io/sanity-astro/commit/9cdb8a552c5c39e7c46bc6354c3489536113d38b))
* **deps:** update dependency @sanity/visual-editing to ^2.13.3 ([#297](https://github.com/sanity-io/sanity-astro/issues/297)) ([5bf3296](https://github.com/sanity-io/sanity-astro/commit/5bf329657bf832d13cc53ed69d9e980fddb5bf72))
* **deps:** update dependency sanity to ^3.75.1 ([#298](https://github.com/sanity-io/sanity-astro/issues/298)) ([22baeec](https://github.com/sanity-io/sanity-astro/commit/22baeec8911a35c3dc17b9243cb45470956a478e))

## [3.2.1](https://github.com/sanity-io/sanity-astro/compare/v3.2.0...v3.2.1) (2025-02-12)


### Bug Fixes

* **deps:** update dependency @sanity/visual-editing to ^2.13.1 ([#286](https://github.com/sanity-io/sanity-astro/issues/286)) ([df4639a](https://github.com/sanity-io/sanity-astro/commit/df4639a4df2e891c681f1a541b5bb551673e8f75))
* **deps:** update dependency @sanity/visual-editing to ^2.13.2 ([#292](https://github.com/sanity-io/sanity-astro/issues/292)) ([77bb3c4](https://github.com/sanity-io/sanity-astro/commit/77bb3c48218781beae9e90ec3da76f8b17585f7d))
* **deps:** update dependency sanity to ^3.75.0 ([#287](https://github.com/sanity-io/sanity-astro/issues/287)) ([305b696](https://github.com/sanity-io/sanity-astro/commit/305b696e4513d6a5f7cb5fc34f3c374424b2339f))

## [3.2.0](https://github.com/sanity-io/sanity-astro/compare/v3.1.11...v3.2.0) (2025-01-31)


### Features

* support embedding studios without ssr ([#275](https://github.com/sanity-io/sanity-astro/issues/275)) ([b1dd953](https://github.com/sanity-io/sanity-astro/commit/b1dd9536a6d778f6898e76a438985c414087222f))

## [3.1.11](https://github.com/sanity-io/sanity-astro/compare/v3.1.10...v3.1.11) (2025-01-29)


### Bug Fixes

* bump license year ([3b87490](https://github.com/sanity-io/sanity-astro/commit/3b87490bb250e5e1b0253e89d02c37b19d475e39))
* **deps:** update dependency @sanity/client to ^6.27.2 ([#271](https://github.com/sanity-io/sanity-astro/issues/271)) ([5560c81](https://github.com/sanity-io/sanity-astro/commit/5560c816046058f51c6def4cb298d532ca12d9d3))
* **deps:** update dependency @sanity/visual-editing to ^2.12.10 ([#270](https://github.com/sanity-io/sanity-astro/issues/270)) ([6cdd08c](https://github.com/sanity-io/sanity-astro/commit/6cdd08c2e923a404e995003b02be3eb61d7368df))
* **deps:** update dependency sanity to ^3.72.1 ([#272](https://github.com/sanity-io/sanity-astro/issues/272)) ([d2b6890](https://github.com/sanity-io/sanity-astro/commit/d2b6890323cf5817397a3cbb1b87f5f437a773f5))
* **deps:** update dependency type-fest to ^4.33.0 ([#246](https://github.com/sanity-io/sanity-astro/issues/246)) ([06985bb](https://github.com/sanity-io/sanity-astro/commit/06985bb10b174014efd63471e8bcafda323b8c8d))

## [3.1.10](https://github.com/sanity-io/sanity-astro/compare/v3.1.9...v3.1.10) (2025-01-14)


### Bug Fixes

* bump visual editing to 2.12.2 to fix refresh connectivity ([#238](https://github.com/sanity-io/sanity-astro/issues/238)) ([3233c60](https://github.com/sanity-io/sanity-astro/commit/3233c60a1264c079a7f1973c809afe20cf39fbe9))

## [3.1.9](https://github.com/sanity-io/sanity-astro/compare/v3.1.8...v3.1.9) (2024-12-18)


### Bug Fixes

* bump react peer ([#233](https://github.com/sanity-io/sanity-astro/issues/233)) ([debdfbe](https://github.com/sanity-io/sanity-astro/commit/debdfbe20f4f430abbb90028ccfca74d39aa500b))

## [3.1.8](https://github.com/sanity-io/sanity-astro/compare/v3.1.7...v3.1.8) (2024-12-12)


### Bug Fixes

* **deps:** upgrade `@sanity/visual-editing` to `2.10.7` ([7af0441](https://github.com/sanity-io/sanity-astro/commit/7af0441f47b78359af165525dddd76053f96f633))

## [3.1.7](https://github.com/sanity-io/sanity-astro/compare/v3.1.6...v3.1.7) (2024-12-12)


### Bug Fixes

* bump `sanity` and `@sanity/visual-editing` to `latest` ([#220](https://github.com/sanity-io/sanity-astro/issues/220)) ([a1274ea](https://github.com/sanity-io/sanity-astro/commit/a1274ea9e171d156d5b6bff7ab49a8fe299e30f1))

## [3.1.6](https://github.com/sanity-io/sanity-astro/compare/v3.1.5...v3.1.6) (2024-08-29)


### Bug Fixes

* error out if studioBasePath looks like an absolute URL ([#211](https://github.com/sanity-io/sanity-astro/issues/211)) ([9dc8b72](https://github.com/sanity-io/sanity-astro/commit/9dc8b72792646c8d1f0f4af1e15bb3c3a9fa5e5a))

## [3.1.5](https://github.com/sanity-io/sanity-astro/compare/v3.1.4...v3.1.5) (2024-08-27)


### Bug Fixes

* allow integration options to be undefined ([#213](https://github.com/sanity-io/sanity-astro/issues/213)) ([0e8924b](https://github.com/sanity-io/sanity-astro/commit/0e8924bcdf2097efebb0d20edadb5a7db9d59b9c))

## [3.1.4](https://github.com/sanity-io/sanity-astro/compare/v3.1.3...v3.1.4) (2024-06-19)


### Bug Fixes

* remove wild semicolon in StudioComponent JSX ([#205](https://github.com/sanity-io/sanity-astro/issues/205)) ([03aedc2](https://github.com/sanity-io/sanity-astro/commit/03aedc21f2b085f855b32c19d6d143209cbb1932))

## [3.1.3](https://github.com/sanity-io/sanity-astro/compare/v3.1.2...v3.1.3) (2024-05-29)


### Bug Fixes

* **visual-editing:** avoid using JSX in the .astro file ([#185](https://github.com/sanity-io/sanity-astro/issues/185)) ([dd92c85](https://github.com/sanity-io/sanity-astro/commit/dd92c8586cd37accdcb859c73cbd9838d5df39b1))
* **visual-editing:** use VisualEditing React component directly ([#183](https://github.com/sanity-io/sanity-astro/issues/183)) ([01619c0](https://github.com/sanity-io/sanity-astro/commit/01619c0ba6eed5ae90cbde3c0c10e2bb679a5fb9))

## [3.1.2](https://github.com/sanity-io/sanity-astro/compare/v3.1.1...v3.1.2) (2024-05-28)


### Bug Fixes

* **deps:** update @sanity/visual-editing ([#179](https://github.com/sanity-io/sanity-astro/issues/179)) ([5648919](https://github.com/sanity-io/sanity-astro/commit/564891989b2b5775ccada155439a5639c8b0ed77))

## [3.1.1](https://github.com/sanity-io/sanity-astro/compare/v3.1.0...v3.1.1) (2024-05-27)


### Bug Fixes

* **deps:** Update dependency @sanity/client to ^6.18.3 ([#139](https://github.com/sanity-io/sanity-astro/issues/139)) ([34bf859](https://github.com/sanity-io/sanity-astro/commit/34bf859431468123c9024e4bf54b62a280149a02))
* **deps:** update visual-editing ([#177](https://github.com/sanity-io/sanity-astro/issues/177)) ([b872ba7](https://github.com/sanity-io/sanity-astro/commit/b872ba735575712aadb5f9e48f57ecd6f608a9c7))

## [3.1.0](https://github.com/sanity-io/sanity-astro/compare/v3.0.1...v3.1.0) (2024-05-23)


### Features

* add VisualEditing component ([#167](https://github.com/sanity-io/sanity-astro/issues/167)) ([54dbbb4](https://github.com/sanity-io/sanity-astro/commit/54dbbb497f0a6bd3f01f95618a94a2cbc11cbaef))


### Bug Fixes

* allow non-JSON ClientConfig ([#166](https://github.com/sanity-io/sanity-astro/issues/166)) ([ed086ff](https://github.com/sanity-io/sanity-astro/commit/ed086ff19600c6a68059fe0a7590f4863d56b9e4))
* **deps:** update sanity and @sanity/client ([#173](https://github.com/sanity-io/sanity-astro/issues/173)) ([6fa2fed](https://github.com/sanity-io/sanity-astro/commit/6fa2fed8082db7c5620d9da5034917357b16ffc2))
* distribute VisualEditing component ([#172](https://github.com/sanity-io/sanity-astro/issues/172)) ([4973aa9](https://github.com/sanity-io/sanity-astro/commit/4973aa9cb6b7ccf4f2ee15495870710fb03ec883))

## [3.0.1](https://github.com/sanity-io/sanity-astro/compare/v3.0.0...v3.0.1) (2024-05-16)


### Bug Fixes

* studio route should not be prerendered as it's a dynamic spa route ([#153](https://github.com/sanity-io/sanity-astro/issues/153)) ([0926f9f](https://github.com/sanity-io/sanity-astro/commit/0926f9fc073dd860a9373651b1d4bd0dd270b1a6))

## [3.0.0](https://github.com/sanity-io/sanity-astro/compare/v2.2.1...v3.0.0) (2024-03-13)


### ⚠ BREAKING CHANGES

* **module:** This exposes the integration as a default export to enable `npx astro add @sanity/astro` as an installation method.
* Remove requirement for hybrid/server rendering ([#147](https://github.com/sanity-io/sanity-astro/issues/147))

### Features

* Remove requirement for hybrid/server rendering ([#147](https://github.com/sanity-io/sanity-astro/issues/147)) ([5e9c011](https://github.com/sanity-io/sanity-astro/commit/5e9c011987176c893fa2451b184f6362b28a9e81))


### Bug Fixes

* **module:** export module as default to enable astro add ([#151](https://github.com/sanity-io/sanity-astro/issues/151)) ([ade3dba](https://github.com/sanity-io/sanity-astro/commit/ade3dba5264fa450186987318e565056630c5b0c))

## [2.2.1](https://github.com/sanity-io/sanity-astro/compare/v2.2.0...v2.2.1) (2024-02-16)


### Bug Fixes

* **deps:** Update dependency @sanity/client to ^6.10.0 ([#113](https://github.com/sanity-io/sanity-astro/issues/113)) ([d376e40](https://github.com/sanity-io/sanity-astro/commit/d376e40cbf9789fe504bc75787ca19e6fee44d19))
* **module:** add back missing module export ([#140](https://github.com/sanity-io/sanity-astro/issues/140)) ([fc27dd5](https://github.com/sanity-io/sanity-astro/commit/fc27dd5e99f3984ddb313ae835800f8771daf6c8))

## [2.2.0](https://github.com/sanity-io/sanity-astro/compare/v2.1.4...v2.2.0) (2024-01-03)


### Features

* support Astro v4 ([#128](https://github.com/sanity-io/sanity-astro/issues/128)) ([c2623ea](https://github.com/sanity-io/sanity-astro/commit/c2623eae3f4c265b3ea6a22e87bfc7d7aacf3360))

## [2.1.4](https://github.com/sanity-io/sanity-astro/compare/v2.1.3...v2.1.4) (2023-10-31)


### Bug Fixes

* **deps:** Update dependency @sanity/ui to ^1.8.3 ([#105](https://github.com/sanity-io/sanity-astro/issues/105)) ([0bb6fe1](https://github.com/sanity-io/sanity-astro/commit/0bb6fe1d1c043a665459ed5523b3ac89a0489115))

## [2.1.3](https://github.com/sanity-io/sanity-astro/compare/v2.1.2...v2.1.3) (2023-10-23)


### Bug Fixes

* **deps:** Update dependency @sanity/client to ^6.7.0 ([#99](https://github.com/sanity-io/sanity-astro/issues/99)) ([fa7cc1c](https://github.com/sanity-io/sanity-astro/commit/fa7cc1c58df4e7aebd70504c206fac2b95a9f299))
* **deps:** update dependency vite to ^4.5.0 ([#97](https://github.com/sanity-io/sanity-astro/issues/97)) ([2a855cd](https://github.com/sanity-io/sanity-astro/commit/2a855cd95a0572caf4f7554eb6f8c1216c96ce69))

## [2.1.2](https://github.com/sanity-io/sanity-astro/compare/v2.1.1...v2.1.2) (2023-10-12)


### Bug Fixes

* exports and config ([#83](https://github.com/sanity-io/sanity-astro/issues/83)) ([48ab268](https://github.com/sanity-io/sanity-astro/commit/48ab2684ca5c4c1c60923e6b6fbd5739528d3a7c))

## [2.1.1](https://github.com/sanity-io/sanity-astro/compare/v2.1.0...v2.1.1) (2023-10-04)

### Bug Fixes

- **ci:** replace semantic-release with release-please ([fe20b74](https://github.com/sanity-io/sanity-astro/commit/fe20b7410b7f5837fad041b78b09a35229e95f51))

## [2.1.0](https://github.com/sanity-io/sanity-astro/compare/v2.0.0...v2.1.0) (2023-10-03)

### Features

- ship typings for virtual modules ([#71](https://github.com/sanity-io/sanity-astro/issues/71)) ([93896fb](https://github.com/sanity-io/sanity-astro/commit/93896fb5dc4f31c9ea3d11bab673e84451926902))

### Bug Fixes

- add prerelease support ([75321d5](https://github.com/sanity-io/sanity-astro/commit/75321d52192369ffee935a4a637d42f45effac12))
- remove accidental dependency ([ebabcbe](https://github.com/sanity-io/sanity-astro/commit/ebabcbe423c427b5db1843dee61a41ac00fbc5e4))

## [2.0.1-beta.26](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.25...v2.0.1-beta.26) (2023-10-03)

### Bug Fixes

- finalize env.d.ts strategy ([a670a66](https://github.com/sanity-io/sanity-astro/commit/a670a661d3d69c6868aba4fd212f7440db001061))

## [2.0.1-beta.25](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.24...v2.0.1-beta.25) (2023-10-03)

### Bug Fixes

- try env.d.ts strategy ([42ce2c7](https://github.com/sanity-io/sanity-astro/commit/42ce2c75c4b17183a795815262be15f902cdf84d))

## [2.0.1-beta.24](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.23...v2.0.1-beta.24) (2023-10-03)

### Bug Fixes

- try env.d.ts strategy ([cf13dcb](https://github.com/sanity-io/sanity-astro/commit/cf13dcbad358f3f443752ef92b930474522ab8ea))

## [2.0.1-beta.23](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.22...v2.0.1-beta.23) (2023-10-03)

### Bug Fixes

- try env.d.ts strategy ([c952546](https://github.com/sanity-io/sanity-astro/commit/c952546648ce760fa53d6849686390a397616c62))

## [2.0.1-beta.22](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.21...v2.0.1-beta.22) (2023-10-03)

### Bug Fixes

- try env.d.ts strategy ([6cc44c8](https://github.com/sanity-io/sanity-astro/commit/6cc44c8de32f052128d6ffc4f9d581b71174bf63))

## [2.0.1-beta.21](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.20...v2.0.1-beta.21) (2023-10-03)

### Bug Fixes

- try env.d.ts strategy ([e334e38](https://github.com/sanity-io/sanity-astro/commit/e334e38c5ed21936e8d050822dff79dd4eb0c44c))

## [2.0.1-beta.20](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.19...v2.0.1-beta.20) (2023-10-03)

### Bug Fixes

- try env.d.ts strategy ([455f994](https://github.com/sanity-io/sanity-astro/commit/455f994aabb3decbc5cedcac73813f7806532a75))

### Reverts

- Revert "chore: add jsx to tsconfig" ([4f767c9](https://github.com/sanity-io/sanity-astro/commit/4f767c96d037e908095091440007be3403ca2cb9))

## [2.0.1-beta.19](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.18...v2.0.1-beta.19) (2023-10-02)

### Bug Fixes

- add [@types](https://github.com/types) ([abcc903](https://github.com/sanity-io/sanity-astro/commit/abcc903a5a96d18f8fd8fcc1dccfaf626e2aed7b))

## [2.0.1-beta.18](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.17...v2.0.1-beta.18) (2023-10-02)

### Bug Fixes

- try including dts in chain ([65c3edb](https://github.com/sanity-io/sanity-astro/commit/65c3edbd1bbc59c353d3170b22a35755d7d61ae3))

## [2.0.1-beta.17](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.16...v2.0.1-beta.17) (2023-10-02)

### Bug Fixes

- config fix ([3c8ea5f](https://github.com/sanity-io/sanity-astro/commit/3c8ea5ff6a6d5e30b647cc41ab5c1d662c44b544))

## [2.0.1-beta.16](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.15...v2.0.1-beta.16) (2023-10-02)

### Bug Fixes

- config fix ([5bbb466](https://github.com/sanity-io/sanity-astro/commit/5bbb466327a27237009cecbb1b9422529d2ec0ea))

## [2.0.1-beta.15](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.14...v2.0.1-beta.15) (2023-10-02)

### Bug Fixes

- config fix ([8785585](https://github.com/sanity-io/sanity-astro/commit/87855852162ebeaf3f31d447fcfdb9b36a706a97))

## [2.0.1-beta.14](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.13...v2.0.1-beta.14) (2023-10-02)

### Bug Fixes

- config fix ([a742296](https://github.com/sanity-io/sanity-astro/commit/a7422965b56919e78ee5fe0e9748800b2f33b840))

## [2.0.1-beta.13](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.12...v2.0.1-beta.13) (2023-10-02)

### Bug Fixes

- config fix ([30916f9](https://github.com/sanity-io/sanity-astro/commit/30916f90abd464aee5bf0094c0072870cb38d955))

## [2.0.1-beta.12](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.11...v2.0.1-beta.12) (2023-10-02)

### Bug Fixes

- config fix ([43db1cd](https://github.com/sanity-io/sanity-astro/commit/43db1cd09cb6fd2d83c732f802d1f7fa64e849e2))

## [2.0.1-beta.11](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.10...v2.0.1-beta.11) (2023-10-02)

### Bug Fixes

- remove dts from files ([a5565cd](https://github.com/sanity-io/sanity-astro/commit/a5565cdf3e52b36ec024a7755dd52161638c1fb4))

## [2.0.1-beta.10](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.9...v2.0.1-beta.10) (2023-10-02)

### Bug Fixes

- add client as peerdep ([6c214cc](https://github.com/sanity-io/sanity-astro/commit/6c214cc1e75698841f0941a65ea4bf684f441d96))

## [2.0.1-beta.9](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.8...v2.0.1-beta.9) (2023-10-02)

### Bug Fixes

- rename plugin ([28d25fe](https://github.com/sanity-io/sanity-astro/commit/28d25febe045fee5a7637799dffb3328109646a4))
- trying different config ([7cb8a3c](https://github.com/sanity-io/sanity-astro/commit/7cb8a3c3231aaaabe5ff38400599908ee2bd1110))

## [2.0.1-beta.8](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.7...v2.0.1-beta.8) (2023-10-02)

### Bug Fixes

- use mjs for esm ([8af14d0](https://github.com/sanity-io/sanity-astro/commit/8af14d0a294a409dd0fab0b8820188c1c5e4780d))
- use named export ([e3d04ef](https://github.com/sanity-io/sanity-astro/commit/e3d04effcc6711af42a3dfc5a79ea21d8bda716a))

## [2.0.1-beta.7](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.6...v2.0.1-beta.7) (2023-10-02)

### Bug Fixes

- clean up type files ([fd896af](https://github.com/sanity-io/sanity-astro/commit/fd896afa93e83321b17c1459e23dedf451d92d15))
- simplify example ([a9433a2](https://github.com/sanity-io/sanity-astro/commit/a9433a28a8d4f62123186acd57a985a52e865450))
- use named export ([624e0b0](https://github.com/sanity-io/sanity-astro/commit/624e0b05095bcdde84f08be3df533d9dff85d6d8))

## [2.0.1-beta.6](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.5...v2.0.1-beta.6) (2023-09-30)

### Bug Fixes

- export types ([130dfec](https://github.com/sanity-io/sanity-astro/commit/130dfecddaff04bddc7491934ffa59658a2257c9))

## [2.0.1-beta.5](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.4...v2.0.1-beta.5) (2023-09-30)

### Bug Fixes

- use referenece path to include module ([8ceb4e6](https://github.com/sanity-io/sanity-astro/commit/8ceb4e6eada0b294b3d57ef008e0ae0938191e28))

## [2.0.1-beta.4](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.3...v2.0.1-beta.4) (2023-09-30)

### Bug Fixes

- include module declaration in dist ([bb4d04f](https://github.com/sanity-io/sanity-astro/commit/bb4d04fe195220eef474258d65f852bcfa2de089))

## [2.0.1-beta.3](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.2...v2.0.1-beta.3) (2023-09-29)

### Bug Fixes

- more typing ([b0efd78](https://github.com/sanity-io/sanity-astro/commit/b0efd781514fcfcf3ec681f865fb10c0405f3941))

## [2.0.1-beta.2](https://github.com/sanity-io/sanity-astro/compare/v2.0.1-beta.1...v2.0.1-beta.2) (2023-09-29)

### Bug Fixes

- include declaration files in build ([1820681](https://github.com/sanity-io/sanity-astro/commit/182068120922e8b4bbe4f1e758933779538f0701))

## [2.0.1-beta.1](https://github.com/sanity-io/sanity-astro/compare/v2.0.0...v2.0.1-beta.1) (2023-09-29)

### Bug Fixes

- add prerelease support ([53e005d](https://github.com/sanity-io/sanity-astro/commit/53e005db5f9bcac36c2c7f4c1c3baf2f1f80627a))
- clean up types and add module declarations ([34cf10d](https://github.com/sanity-io/sanity-astro/commit/34cf10dba261f67a58fe597051e8724d0df3d8ab))
- update lockfile ([77c4062](https://github.com/sanity-io/sanity-astro/commit/77c406208771f547359069b10462aa62a7f05fce))

## [2.0.0](https://github.com/sanity-io/sanity-astro/compare/v1.3.0...v2.0.0) (2023-09-29)

### ⚠ BREAKING CHANGES

- This deprecates the `useSanityClient` hook and exposes `sanityClient` on the 'sanity:client' module

### Features

- remove hook and refactor to virtual module ([9eb2236](https://github.com/sanity-io/sanity-astro/commit/9eb2236b0df5a3ed258a3819ec8ba27fb5a9458e))

### Bug Fixes

- add mention of examples ([692e80e](https://github.com/sanity-io/sanity-astro/commit/692e80e48954c74c8a5ed5ffd3ccdc33e47dd0bb))
- **readme:** update documentation for new module names ([0ece721](https://github.com/sanity-io/sanity-astro/commit/0ece721683c54710e216f3ec0a9ab13c55e3381e))

## [1.3.0](https://github.com/sanity-io/sanity-astro/compare/v1.2.1...v1.3.0) (2023-09-01)

### Features

- add Astro 3 support ([#53](https://github.com/sanity-io/sanity-astro/issues/53)) ([8e9f976](https://github.com/sanity-io/sanity-astro/commit/8e9f976ce07dbcfaebc2ab50bc3735a432181168))

## [1.2.1](https://github.com/sanity-io/sanity-astro/compare/v1.2.0...v1.2.1) (2023-08-24)

### Bug Fixes

- **deps:** Update dependency @sanity/ui to ^1.7.10 ([#39](https://github.com/sanity-io/sanity-astro/issues/39)) ([e980ba0](https://github.com/sanity-io/sanity-astro/commit/e980ba057caaf218ba4660b0e903a81fcc99898f))
- **deps:** update dependency @sanity/ui to ^1.7.11 ([#44](https://github.com/sanity-io/sanity-astro/issues/44)) ([5d833af](https://github.com/sanity-io/sanity-astro/commit/5d833af8dd17eca0488335bf50248be193f47036))

## [1.2.0](https://github.com/sanity-io/sanity-astro/compare/v1.1.5...v1.2.0) (2023-08-24)

### Features

- Make studio embedding optional ([#40](https://github.com/sanity-io/sanity-astro/issues/40)) ([5690114](https://github.com/sanity-io/sanity-astro/commit/5690114eb2a0be761e695daf013e982d2cc30a85))
- Make studio optional ([#42](https://github.com/sanity-io/sanity-astro/issues/42)) ([c90b3bf](https://github.com/sanity-io/sanity-astro/commit/c90b3bf759bb4d5aea06d6dc8a09101775e21748))

## [1.1.5](https://github.com/sanity-io/sanity-astro/compare/v1.1.4...v1.1.5) (2023-08-22)

### Bug Fixes

- remove styled components peer dependency (again) ([3adb51f](https://github.com/sanity-io/sanity-astro/commit/3adb51f387d44c80723ef0a748310822211a800d))

## [1.1.4](https://github.com/sanity-io/sanity-astro/compare/v1.1.3...v1.1.4) (2023-08-22)

### Bug Fixes

- Remove styled components and preloaded theme support ([#29](https://github.com/sanity-io/sanity-astro/issues/29)) ([8a0f16e](https://github.com/sanity-io/sanity-astro/commit/8a0f16e94e05d6c7ac1a262cb61e18450c8bbd28))

## [1.1.3](https://github.com/sanity-io/sanity-astro/compare/v1.1.2...v1.1.3) (2023-08-22)

### Bug Fixes

- remove support for themed studio container ([#27](https://github.com/sanity-io/sanity-astro/issues/27)) ([9a1722a](https://github.com/sanity-io/sanity-astro/commit/9a1722a118f9b01d532da42602f056b5852b0f5c))

## [1.1.2](https://github.com/sanity-io/sanity-astro/compare/v1.1.1...v1.1.2) (2023-08-22)

### Bug Fixes

- add styled components as peer dependency ([#26](https://github.com/sanity-io/sanity-astro/issues/26)) ([1a2b797](https://github.com/sanity-io/sanity-astro/commit/1a2b797e8284541a4837b4d6e0b896ea55a59358))

## [1.1.1](https://github.com/sanity-io/sanity-astro/compare/v1.1.0...v1.1.1) (2023-08-22)

### Bug Fixes

- use node friendlier export conditions ([04ac44b](https://github.com/sanity-io/sanity-astro/commit/04ac44b61870dd287766e851894cbf20f17a6aa5))

## [1.1.0](https://github.com/sanity-io/sanity-astro/compare/v1.0.2...v1.1.0) (2023-08-22)

### Features

- add embedded studio ([#20](https://github.com/sanity-io/sanity-astro/issues/20)) ([77b62b0](https://github.com/sanity-io/sanity-astro/commit/77b62b0080aa806c078844d471da6c6c1e454de8))

### Bug Fixes

- **deps:** Update dependency @sanity/ui to ^1.7.9 ([#22](https://github.com/sanity-io/sanity-astro/issues/22)) ([4e06b99](https://github.com/sanity-io/sanity-astro/commit/4e06b997c65c5098ff455efe3a4a28218809d020))

## [1.0.2](https://github.com/sanity-io/sanity-astro/compare/v1.0.1...v1.0.2) (2023-08-22)

### Bug Fixes

- **deps:** update dependency @sanity/client to ^6.4.9 ([9ca2da9](https://github.com/sanity-io/sanity-astro/commit/9ca2da948d3136e6377d4825f5f49ff76614e57d))

## [1.0.1](https://github.com/sanity-io/sanity-astro/compare/v1.0.0...v1.0.1) (2023-08-09)

### Bug Fixes

- declare types in package.json ([#9](https://github.com/sanity-io/sanity-astro/issues/9)) ([8e729af](https://github.com/sanity-io/sanity-astro/commit/8e729afb9de44a1e049759d6491fcf8adb2d9f71))

## 1.0.0 (2023-08-09)

Initial release
