import type { App } from 'vue'
import type { TraceStore } from './store'
import type { VuePilotEvent } from './types'
import { explainLatestInterestingUpdate } from './explain'
import { getLocale } from './i18n/preference'

const TIMELINE_LAYER_ID = 'vuepilot-spike-timeline'
const INSPECTOR_ID = 'vuepilot-spike-inspector'

export async function setupVuePilotDevtools(app: App, store: TraceStore): Promise<{
  available: boolean
  reason: string
}> {
  try {
    const mod = await import('@vue/devtools-api')
    const setupDevToolsPlugin =
      mod.setupDevToolsPlugin ?? (mod as { setupDevtoolsPlugin?: typeof mod.setupDevToolsPlugin }).setupDevtoolsPlugin

    if (!setupDevToolsPlugin) {
      return {
        available: false,
        reason: '@vue/devtools-api did not export setupDevToolsPlugin / setupDevtoolsPlugin.',
      }
    }

    setupDevToolsPlugin(
      {
        id: 'vuepilot-spike',
        label: 'VuePilot Spike',
        packageName: 'vuepilot-technical-spike',
        homepage: 'https://github.com/vuepilot',
        app,
      },
      (api) => {
        api.addTimelineLayer({
          id: TIMELINE_LAYER_ID,
          label: 'VuePilot',
          color: 0x0f766e,
        })

        api.addInspector({
          id: INSPECTOR_ID,
          label: 'VuePilot Spike',
          icon: 'insights',
          treeFilterPlaceholder: 'Search VuePilot nodes',
        })

        api.on.getInspectorTree((payload) => {
          if (payload.inspectorId !== INSPECTOR_ID) return
          payload.rootNodes = [
            {
              id: 'overview',
              label: 'Overview',
            },
            {
              id: 'latest-explanation',
              label: 'Latest Explanation',
            },
          ]
        })

        api.on.getInspectorState((payload) => {
          if (payload.inspectorId !== INSPECTOR_ID) return
          const events = store.getAll()

          if (payload.nodeId === 'overview') {
            payload.state = {
              session: [
                { key: 'eventCount', value: events.length },
                {
                  key: 'lastEvent',
                  value: events.at(-1)?.type ?? 'none',
                },
              ],
            }
            return
          }

          if (payload.nodeId === 'latest-explanation') {
            const explanation = explainLatestInterestingUpdate(events, getLocale())
            payload.state = {
              explanation: explanation
                ? [
                    { key: 'summary', value: explanation.summary },
                    { key: 'evidenceLevel', value: explanation.evidenceLevel },
                    { key: 'confidence', value: explanation.confidence },
                    { key: 'whatHappened', value: explanation.whatHappened },
                    {
                      key: 'precedingObservableChange',
                      value: explanation.precedingObservableChange,
                    },
                    {
                      key: 'possibleRenderReason',
                      value: explanation.possibleRenderReason,
                    },
                    { key: 'facts', value: explanation.facts },
                    { key: 'correlations', value: explanation.correlations },
                    { key: 'inferences', value: explanation.inferences },
                    { key: 'unavailable', value: explanation.unavailable },
                  ]
                : [{ key: 'status', value: 'No explainable update yet.' }],
            }
          }
        })

        store.subscribe((events) => {
          const latest = events.at(-1)
          if (!latest) return
          pushTimelineEvent(api, latest)
          api.sendInspectorTree(INSPECTOR_ID)
          api.sendInspectorState(INSPECTOR_ID)
        })
      },
    )

    return {
      available: true,
      reason:
        'setupDevToolsPlugin registered custom inspector + timeline layer. Full UI requires Vue DevTools client connected.',
    }
  } catch (error) {
    return {
      available: false,
      reason: `Failed to load @vue/devtools-api: ${error instanceof Error ? error.message : String(error)}`,
    }
  }
}

function pushTimelineEvent(
  api: {
    addTimelineEvent: (options: {
      layerId: string
      event: {
        time: number
        data: Record<string, unknown>
        title: string
        subtitle?: string
      }
    }) => void
  },
  event: VuePilotEvent,
): void {
  api.addTimelineEvent({
    layerId: TIMELINE_LAYER_ID,
    event: {
      time: event.timestamp,
      title: event.type,
      subtitle: event.componentName,
      data: {
        id: event.id,
        sequence: event.sequence,
        componentId: event.componentId,
        confidence: event.metadata.confidence,
        payload: event.payload,
      },
    },
  })
}
