export { createVuePilotSpike, createVuePilot } from './plugin'
export type { VuePilotSpikeOptions, VuePilotSpikeHandle } from './plugin'
export { traceStore, TraceStore } from './store'
export {
  explainComponentUpdate,
  explainLatestInterestingUpdate,
  MAX_SEQUENCE_GAP,
  TEMPORAL_HINT_MS,
} from './explain'
export { getComponentId, getComponentName } from './identity'
export { snapshotProps, diffProps } from './props'
export type { PropChange } from './props'
export {
  getExplainMessages,
  getLocale,
  setLocale,
  subscribeLocale,
  getLocaleDir,
  getCurrentLocaleDir,
  LOCALE_OPTIONS,
  isLocale,
} from './i18n'
export type { Locale, LocaleOption, ExplainMessages } from './i18n'
export type {
  VuePilotEvent,
  Explanation,
  EvidenceLevel,
  Confidence,
  EventType,
} from './types'
