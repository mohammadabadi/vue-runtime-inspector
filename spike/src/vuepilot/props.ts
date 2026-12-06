import type { ComponentPublicInstance } from 'vue'

export type PropChange = { name: string; from: unknown; to: unknown }

/**
 * Shallow prop snapshot.
 * Values are stored by reference — no deep clone (Phase 2 rule).
 */
export function snapshotProps(instance: ComponentPublicInstance): Record<string, unknown> {
  const props = instance.$props as Record<string, unknown>
  const snapshot: Record<string, unknown> = {}
  for (const key of Object.keys(props)) {
    snapshot[key] = props[key]
  }
  return snapshot
}

/**
 * Shallow prop diff using Object.is.
 * Detects added/removed keys and replaced values.
 * Does not detect in-place mutation of the same object/array reference.
 */
export function diffProps(
  previous: Record<string, unknown>,
  next: Record<string, unknown>,
): PropChange[] {
  const keys = new Set([...Object.keys(previous), ...Object.keys(next)])
  const changes: PropChange[] = []
  for (const key of keys) {
    if (!Object.is(previous[key], next[key])) {
      changes.push({ name: key, from: previous[key], to: next[key] })
    }
  }
  return changes
}
