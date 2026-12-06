import type { ComponentPublicInstance } from 'vue'

/**
 * Public-instance identity and per-instance spike state.
 * Uses WeakMap keyed by ComponentPublicInstance — no Vue internal fields (`instance.$`).
 *
 * Parent linkage does not use `$parent` for ID assignment. In Vue / VTU, `child.$parent`
 * is not always reference-equal to the parent's mixin `this`, which would create duplicate
 * WeakMap identities. Instead we record parent IDs with a mount-time instance stack
 * (beforeCreate push → mounted pop), which uses the same `this` references.
 */
const componentIds = new WeakMap<ComponentPublicInstance, string>()
const parentIds = new WeakMap<ComponentPublicInstance, string>()
const parentNames = new WeakMap<ComponentPublicInstance, string>()
const previousProps = new WeakMap<ComponentPublicInstance, Record<string, unknown>>()
const skippedInstances = new WeakSet<ComponentPublicInstance>()
const mountStack: ComponentPublicInstance[] = []

let nextId = 1

export function getComponentName(instance: ComponentPublicInstance): string {
  const options = instance.$options as { name?: string; __name?: string }
  // `$options.name` is the public name option.
  // `__name` is SFC compiler-inferred and commonly present when `name` is omitted.
  return options.name || options.__name || 'Anonymous'
}

export function getComponentId(instance: ComponentPublicInstance): string {
  const existing = componentIds.get(instance)
  if (existing) return existing

  const id = `${getComponentName(instance)}#${nextId}`
  nextId += 1
  componentIds.set(instance, id)
  return id
}

export function registerMountStack(instance: ComponentPublicInstance): void {
  const parent = mountStack[mountStack.length - 1]
  if (parent) {
    parentIds.set(instance, getComponentId(parent))
    parentNames.set(instance, getComponentName(parent))
  }
  getComponentId(instance)
  mountStack.push(instance)
}

export function finishMountStack(instance: ComponentPublicInstance): void {
  const top = mountStack[mountStack.length - 1]
  if (top === instance) {
    mountStack.pop()
    return
  }

  const index = mountStack.lastIndexOf(instance)
  if (index >= 0) {
    mountStack.splice(index, 1)
  }
}

export function getParentComponentId(instance: ComponentPublicInstance): string | undefined {
  return parentIds.get(instance)
}

export function getParentComponentName(instance: ComponentPublicInstance): string | undefined {
  return parentNames.get(instance)
}

export function markSkipped(instance: ComponentPublicInstance): void {
  skippedInstances.add(instance)
}

export function isSkipped(instance: ComponentPublicInstance): boolean {
  return skippedInstances.has(instance)
}

export function getPreviousProps(
  instance: ComponentPublicInstance,
): Record<string, unknown> | undefined {
  return previousProps.get(instance)
}

export function setPreviousProps(
  instance: ComponentPublicInstance,
  props: Record<string, unknown>,
): void {
  previousProps.set(instance, props)
}

/** Test-only helper to reset monotonic id counter and mount stack between suites. */
export function resetIdentityCounterForTests(): void {
  nextId = 1
  mountStack.length = 0
}
