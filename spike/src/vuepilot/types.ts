export type EventType =
  | 'component:mounted'
  | 'component:before-update'
  | 'component:updated'
  | 'component:unmounted'
  | 'component:prop-changed'
  | 'reactivity:triggered'
  | 'pinia:mutation'
  | 'runtime:error'

export type Confidence = 'exact' | 'inferred' | 'unknown'

export type EvidenceLevel = 'A' | 'B' | 'C'

export interface VuePilotEvent {
  id: string
  type: EventType
  timestamp: number
  sequence: number
  appId: string
  componentId?: string
  componentName?: string
  parentComponentId?: string
  parentComponentName?: string
  payload: Record<string, unknown>
  metadata: {
    adapter: string
    confidence: Confidence
  }
}

export interface Explanation {
  targetComponentId: string
  targetComponentName: string
  evidenceLevel: EvidenceLevel
  confidence: Confidence
  summary: string
  whatHappened: string
  precedingObservableChange: string
  possibleRenderReason: string
  unavailable: string[]
  relatedEventIds: string[]
  facts: string[]
  correlations: string[]
  inferences: string[]
}
