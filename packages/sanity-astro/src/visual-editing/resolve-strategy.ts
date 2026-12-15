import type {RefreshStrategy} from './refresh-strategy.js'

export type VisualEditingEngine = 'pr-reload' | 'in-place'

export interface ResolveVisualEditingEngineInput {
  enabled?: boolean
  experimental_refreshStrategy?: RefreshStrategy | string
}

/**
 * Pure precedence router for `<VisualEditing />`:
 * - Disabled (`!enabled`): mounts nothing.
 * - Explicit `experimental_refreshStrategy="in-place"`: mounts `main`'s quarantined morph sibling.
 * - Default (omitted, `'reload'`, or unrecognized runtime value): mounts the hardened PR reload sibling.
 */
export function resolveVisualEditingEngine(
  props: ResolveVisualEditingEngineInput,
): VisualEditingEngine | null {
  if (!props.enabled) {
    return null
  }
  if (props.experimental_refreshStrategy === 'in-place') {
    return 'in-place'
  }
  return 'pr-reload'
}
