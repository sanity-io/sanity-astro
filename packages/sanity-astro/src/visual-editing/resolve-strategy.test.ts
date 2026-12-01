// @vitest-environment node
import {describe, expect, it} from 'vitest'

import {
  resolveVisualEditingEngine,
  type ResolveVisualEditingEngineInput,
  type VisualEditingEngine,
} from './resolve-strategy.js'

describe('resolveVisualEditingEngine', () => {
  it.each<{
    name: string
    props: ResolveVisualEditingEngineInput
    expected: VisualEditingEngine | null
  }>([
    {
      name: 'returns null when enabled is omitted',
      props: {},
      expected: null,
    },
    {
      name: 'returns null when enabled is false',
      props: {enabled: false},
      expected: null,
    },
    {
      name: 'short-circuits disabled even when in-place is explicitly requested',
      props: {enabled: false, experimental_refreshStrategy: 'in-place'},
      expected: null,
    },
    {
      name: 'routes to pr-reload by default when enabled',
      props: {enabled: true},
      expected: 'pr-reload',
    },
    {
      name: 'routes to pr-reload when strategy is explicitly reload',
      props: {enabled: true, experimental_refreshStrategy: 'reload'},
      expected: 'pr-reload',
    },
    {
      name: 'routes to quarantined in-place engine only on explicit opt-in',
      props: {enabled: true, experimental_refreshStrategy: 'in-place'},
      expected: 'in-place',
    },
    {
      name: 'falls back to pr-reload on undefined strategy',
      props: {enabled: true, experimental_refreshStrategy: undefined},
      expected: 'pr-reload',
    },
    {
      name: 'falls back safely to pr-reload on unrecognized runtime strings',
      props: {enabled: true, experimental_refreshStrategy: 'unexpected-mode'},
      expected: 'pr-reload',
    },
  ])('$name', ({props, expected}) => {
    expect(resolveVisualEditingEngine(props)).toBe(expected)
  })
})
