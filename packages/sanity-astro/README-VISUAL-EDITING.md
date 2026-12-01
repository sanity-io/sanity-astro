---
# this is a temporary until merge into upgraded README.md
---

## Visual Editing & Refresh Strategies

`@sanity/astro/visual-editing` provides a drop-in `<VisualEditing />` component for live Presentation Tool previews, click-to-edit overlays, and server-side perspective synchronization.

### Default Strategy: Hardened Reload (Recommended)

By default, `<VisualEditing />` uses a deterministic two-phase reload protocol paired with host-isolated perspective cookies (`@sanity/astro/middleware`). Committed mutations trigger an immediate refresh on the next turn so Comlink acknowledges cleanly, followed by a bounded post-load catch-up pass (`PUBLIC_SANITY_ASSURE_TYPING_INTERVAL`, default `1200` ms) so trailing keystrokes typed during unload, reconnect, or Content Lake propagation are never lost. Third-party script injections, carousels, and stateful client widgets re-initialize cleanly on every update.

```astro
---
import { VisualEditing } from '@sanity/astro/visual-editing'

const visualEditingEnabled =
  import.meta.env.PUBLIC_SANITY_VISUAL_EDITING_ENABLED === 'true'
---

<VisualEditing enabled="{visualEditingEnabled}"/>
```

If enabled is omitted, <VisualEditing /> reads PUBLIC_SANITY_VISUAL_EDITING_ENABLED === 'true' automatically. Set PUBLIC_SANITY_ASSURE_TYPING_INTERVAL=0 in your deployment environment to disable the post-load catch-up pass.

| Prop                         | Type                       | Default                                             | Description                                                        |
| ---------------------------- | -------------------------- | --------------------------------------------------- | ------------------------------------------------------------------ |
| enabled                      | boolean                    | PUBLIC_SANITY_VISUAL_EDIT<br>ING_ENABLED === 'true' | Enables visual editing overlays and refresh handling.              |
| zIndexnumber                 | string                     | undefined                                           | Custom CSS z-index for overlay controls.                           |
| keepStegaOnCopy              | boolean                    | undefined                                           | Preserves stega encoding when copying text in preview mode.        |
| experimental_refreshStrategy | 'reload' &#124; 'in-place' | 'reload'                                            | Set 'in-place' to opt into the experimental DOM-morphing strategy. |

## Experimental Strategy: In-Place DOM Morphing

To opt into the experimental in-place DOM-morphing engine, pass experimental_refreshStrategy="in-place". The morphing client (bootstrap.ts / client.ts / idiomorph) is quarantined behind its own sibling component and is never loaded on default reload routes.

```
<VisualEditing enabled="{visualEditingEnabled}" experimental_refreshStrategy="in-place"/>
```

> [!NOTE]
> In-place DOM morphing patches the live DOM without a full page reload and can conflict with third-party script injections, stateful client widgets, and complex interactive components. Omit this prop to stay on the default reload strategy.

## Legacy Escape Hatch: @sanity/astro/visual-editing-legacy

If you need a minimal legacy visual editing entry point isolated from both the hardened reload engine and the experimental in-place morpher, import it from the dedicated subpath so standard builds never pull legacy code into the main switchboard:

```
---
import VisualEditingLegacy from '@sanity/astro/visual-editing-legacy'
---

<VisualEditingLegacy enabled="{visualEditingEnabled}"/>
```
