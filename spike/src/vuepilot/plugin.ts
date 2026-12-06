import type { App, ComponentPublicInstance } from 'vue'
import type { Pinia, PiniaPluginContext } from 'pinia'
import { setupVuePilotDevtools } from './devtools'
import {
  finishMountStack,
  getComponentId,
  getComponentName,
  getParentComponentId,
  getParentComponentName,
  getPreviousProps,
  isSkipped,
  markSkipped,
  registerMountStack,
  setPreviousProps,
} from './identity'
import { diffProps, snapshotProps } from './props'
import { traceStore, type TraceStore } from './store'
import type { Confidence, VuePilotEvent } from './types'

const APP_ID = 'spike-app'
const INTERNAL_FLAG = '__vuePilotSpikeInstalled'

export interface VuePilotSpikeOptions {
  /** When true, also attempt Vue DevTools plugin registration. */
  devtools?: boolean
  /** Bounded temporal notes are handled in explain.ts; store max is fixed for spike. */
  pinia?: Pinia
}

export interface VuePilotSpikeHandle {
  store: TraceStore
  devtools: { available: boolean; reason: string }
}

function shouldSkip(instance: ComponentPublicInstance): boolean {
  const name = getComponentName(instance)
  return name === 'SpikePanel' || name === 'Anonymous'
}

function normalizeRenderTrigger(event: unknown): {
  key: string | undefined
  triggerType: string | undefined
  readable: boolean
} {
  if (!event || typeof event !== 'object') {
    return { key: undefined, triggerType: undefined, readable: false }
  }

  const detail = event as { key?: unknown; type?: unknown }
  const rawKey = detail.key
  const rawType = detail.type

  const key =
    typeof rawKey === 'symbol'
      ? rawKey.description ?? String(rawKey)
      : rawKey === undefined || rawKey === null
        ? undefined
        : String(rawKey)

  const triggerType =
    rawType === undefined || rawType === null ? undefined : String(rawType)

  return {
    key,
    triggerType,
    readable: Boolean(key || triggerType),
  }
}

function parentInfo(instance: ComponentPublicInstance): {
  parentComponentId?: string
  parentComponentName?: string
} {
  return {
    parentComponentId: getParentComponentId(instance),
    parentComponentName: getParentComponentName(instance),
  }
}

export function createVuePilotSpike(options: VuePilotSpikeOptions = {}) {
  return {
    install(app: App): VuePilotSpikeHandle {
      const existing = (app as App & { [INTERNAL_FLAG]?: VuePilotSpikeHandle })[INTERNAL_FLAG]
      if (existing) return existing

      const store = traceStore
      store.clear()

      const push = (
        partial: Omit<VuePilotEvent, 'id' | 'timestamp' | 'sequence' | 'appId' | 'metadata'> & {
          confidence?: Confidence
          adapter?: string
        },
      ): void => {
        store.push({
          id: crypto.randomUUID(),
          timestamp: performance.now(),
          sequence: store.nextSequence(),
          appId: APP_ID,
          type: partial.type,
          componentId: partial.componentId,
          componentName: partial.componentName,
          parentComponentId: partial.parentComponentId,
          parentComponentName: partial.parentComponentName,
          payload: partial.payload,
          metadata: {
            adapter: partial.adapter ?? 'vue-adapter',
            confidence: partial.confidence ?? 'exact',
          },
        })
      }

      app.mixin({
        beforeCreate() {
          const instance = this as ComponentPublicInstance
          if (shouldSkip(instance)) {
            markSkipped(instance)
          }
          registerMountStack(instance)
        },
        mounted() {
          const instance = this as ComponentPublicInstance
          try {
            if (!isSkipped(instance)) {
              const props = snapshotProps(instance)
              setPreviousProps(instance, props)

              push({
                type: 'component:mounted',
                componentId: getComponentId(instance),
                componentName: getComponentName(instance),
                ...parentInfo(instance),
                payload: { props },
                confidence: 'exact',
              })
            }
          } finally {
            finishMountStack(instance)
          }
        },
        beforeUpdate() {
          const instance = this as ComponentPublicInstance
          if (isSkipped(instance)) return

          const previous = getPreviousProps(instance) ?? {}
          const next = snapshotProps(instance)
          const changes = diffProps(previous, next)
          const id = getComponentId(instance)
          const name = getComponentName(instance)
          const parent = parentInfo(instance)

          push({
            type: 'component:before-update',
            componentId: id,
            componentName: name,
            ...parent,
            payload: {},
            confidence: 'exact',
          })

          // Props are already updated when beforeUpdate runs.
          if (changes.length > 0) {
            push({
              type: 'component:prop-changed',
              componentId: id,
              componentName: name,
              ...parent,
              payload: { changes },
              confidence: 'exact',
              adapter: 'vue-props-diff',
            })
          }
        },
        updated() {
          const instance = this as ComponentPublicInstance
          if (isSkipped(instance)) return

          const next = snapshotProps(instance)
          const previous = getPreviousProps(instance) ?? {}
          const changes = diffProps(previous, next)

          push({
            type: 'component:updated',
            componentId: getComponentId(instance),
            componentName: getComponentName(instance),
            ...parentInfo(instance),
            payload: {
              propChangeCount: changes.length,
            },
            confidence: 'exact',
          })

          setPreviousProps(instance, next)
        },
        unmounted() {
          const instance = this as ComponentPublicInstance
          if (isSkipped(instance)) return
          push({
            type: 'component:unmounted',
            componentId: getComponentId(instance),
            componentName: getComponentName(instance),
            payload: {},
            confidence: 'exact',
          })
        },
        renderTriggered(event: unknown) {
          const instance = this as ComponentPublicInstance
          if (isSkipped(instance)) return
          const normalized = normalizeRenderTrigger(event)
          push({
            type: 'reactivity:triggered',
            componentId: getComponentId(instance),
            componentName: getComponentName(instance),
            payload: {
              key: normalized.key,
              triggerType: normalized.triggerType,
              readable: normalized.readable,
            },
            confidence: 'exact',
            adapter: 'vue-renderTriggered',
          })
        },
      })

      const previousErrorHandler = app.config.errorHandler
      app.config.errorHandler = (err, instance, info) => {
        const component = instance as ComponentPublicInstance | null
        push({
          type: 'runtime:error',
          componentId: component ? getComponentId(component) : undefined,
          componentName: component ? getComponentName(component) : undefined,
          payload: {
            message: err instanceof Error ? err.message : String(err),
            info,
          },
          confidence: 'exact',
          adapter: 'vue-errorHandler',
        })
        if (previousErrorHandler) {
          previousErrorHandler(err, instance, info)
        } else if (import.meta.env.DEV) {
          console.error(err)
        }
      }

      if (options.pinia) {
        installPiniaAdapter(options.pinia, push)
      }

      const handle: VuePilotSpikeHandle = {
        store,
        devtools: {
          available: false,
          reason: 'DevTools registration skipped.',
        },
      }

      ;(app as App & { [INTERNAL_FLAG]?: VuePilotSpikeHandle })[INTERNAL_FLAG] = handle

      if (options.devtools !== false) {
        void setupVuePilotDevtools(app, store).then((result) => {
          handle.devtools = result
        })
      }

      return handle
    },
  }
}

function installPiniaAdapter(
  pinia: Pinia,
  push: (
    partial: Omit<VuePilotEvent, 'id' | 'timestamp' | 'sequence' | 'appId' | 'metadata'> & {
      confidence?: Confidence
      adapter?: string
    },
  ) => void,
): void {
  pinia.use(({ store }: PiniaPluginContext) => {
    store.$subscribe(
      (mutation) => {
        push({
          type: 'pinia:mutation',
          payload: {
            storeId: store.$id,
            type: mutation.type,
            store: mutation.storeId,
          },
          confidence: 'exact',
          adapter: 'pinia-subscribe',
        })
      },
      { detached: true },
    )
  })
}

/**
 * Installation friction note:
 * Zero-config auto-injection was not implemented in this spike.
 * Evaluated approaches:
 * 1) explicit app.use(createVuePilotSpike()) — works, one line
 * 2) vite plugin transform injecting import — possible future
 * 3) import side-effect — fragile ordering with pinia
 */
export function createVuePilot(): ReturnType<typeof createVuePilotSpike> {
  return createVuePilotSpike()
}
