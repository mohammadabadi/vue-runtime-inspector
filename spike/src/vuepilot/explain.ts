import { getExplainMessages } from './i18n/messages'
import { getLocale } from './i18n/preference'
import type { Locale } from './i18n/types'
import type { Explanation, EvidenceLevel, VuePilotEvent } from './types'

/** Soft bound to keep searches in the same activity burst. Not proof of causation. */
export const MAX_SEQUENCE_GAP = 30

/** Assistive only — never sufficient alone for Level B/A. */
export const TEMPORAL_HINT_MS = 50

function serialize(value: unknown): string {
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

function inSequenceWindow(candidate: VuePilotEvent, target: VuePilotEvent): boolean {
  return (
    candidate.sequence < target.sequence &&
    target.sequence - candidate.sequence <= MAX_SEQUENCE_GAP
  )
}

function findPrecedingBySequence(
  events: VuePilotEvent[],
  target: VuePilotEvent,
  predicate: (event: VuePilotEvent) => boolean,
): VuePilotEvent | undefined {
  return [...events]
    .reverse()
    .find((event) => inSequenceWindow(event, target) && predicate(event))
}

function timestampsClose(a: VuePilotEvent, b: VuePilotEvent): boolean {
  return Math.abs(a.timestamp - b.timestamp) <= TEMPORAL_HINT_MS
}

function isReadableRenderTrigger(event: VuePilotEvent): boolean {
  if (event.payload.readable === false) return false
  const key = event.payload.key
  const triggerType = event.payload.triggerType
  if (key === undefined || key === null || key === '' || key === 'unknown') {
    return Boolean(triggerType && triggerType !== 'unknown')
  }
  return true
}

/**
 * Level B parent correlation uses lifecycle + parent/child ids + sequence order.
 * Time proximity may be mentioned as a hint, never as the reason alone.
 */
function findParentLifecycleCorrelation(
  events: VuePilotEvent[],
  target: VuePilotEvent,
): { event: VuePilotEvent; mode: 'before-update' | 'updated-after-child' } | undefined {
  if (!target.parentComponentId) return undefined

  const parentBefore = findPrecedingBySequence(
    events,
    target,
    (event) =>
      event.type === 'component:before-update' &&
      event.componentId === target.parentComponentId,
  )
  if (parentBefore) {
    return { event: parentBefore, mode: 'before-update' }
  }

  const parentUpdatedAfter = events.find(
    (event) =>
      event.type === 'component:updated' &&
      event.componentId === target.parentComponentId &&
      event.sequence > target.sequence &&
      event.sequence - target.sequence <= MAX_SEQUENCE_GAP,
  )
  if (parentUpdatedAfter) {
    return { event: parentUpdatedAfter, mode: 'updated-after-child' }
  }

  return undefined
}

export function explainComponentUpdate(
  events: VuePilotEvent[],
  componentId: string,
  locale: Locale = getLocale(),
): Explanation | null {
  const t = getExplainMessages(locale)
  const updates = events.filter(
    (event) => event.type === 'component:updated' && event.componentId === componentId,
  )
  if (updates.length === 0) {
    return null
  }

  const target = updates[updates.length - 1]!
  const componentName = target.componentName ?? componentId

  const propChange = findPrecedingBySequence(
    events,
    target,
    (event) =>
      event.type === 'component:prop-changed' && event.componentId === componentId,
  )

  const renderTrigger = findPrecedingBySequence(
    events,
    target,
    (event) =>
      event.type === 'reactivity:triggered' && event.componentId === componentId,
  )

  const piniaMutation = findPrecedingBySequence(
    events,
    target,
    (event) => event.type === 'pinia:mutation',
  )

  const parentCorrelation = findParentLifecycleCorrelation(events, target)

  const relatedEventIds: string[] = [target.id]
  const facts: string[] = [t.updateCycle(componentName)]
  const correlations: string[] = []
  const inferences: string[] = []
  const unavailable: string[] = []

  let evidenceLevel: EvidenceLevel = 'C'
  let confidence: Explanation['confidence'] = 'unknown'
  let precedingObservableChange = t.noRelatedChange
  let possibleRenderReason = t.unknownReason
  let summary = t.unknownSummary(componentName)

  if (propChange) {
    evidenceLevel = 'A'
    confidence = 'exact'
    relatedEventIds.push(propChange.id)
    const changes =
      (propChange.payload.changes as Array<{
        name: string
        from: unknown
        to: unknown
      }>) ?? []
    const changeText =
      changes.length > 0
        ? changes
            .map((change) => `${change.name}: ${serialize(change.from)} → ${serialize(change.to)}`)
            .join(', ')
        : t.oneOrMoreProps
    facts.push(t.propFact(componentName, changeText))
    precedingObservableChange = t.propPreceding(changeText)
    possibleRenderReason = t.propReason
    summary = t.propSummary(componentName, changeText)
  } else if (renderTrigger) {
    evidenceLevel = 'A'
    confidence = 'exact'
    relatedEventIds.push(renderTrigger.id)
    if (isReadableRenderTrigger(renderTrigger)) {
      facts.push(
        t.renderTriggered(
          String(renderTrigger.payload.key),
          String(renderTrigger.payload.triggerType ?? 'unknown'),
        ),
      )
      precedingObservableChange = t.renderPreceding(String(renderTrigger.payload.key))
      summary = t.renderSummary(componentName)
    } else {
      facts.push(t.renderUnreadableFact)
      precedingObservableChange = t.renderUnreadablePreceding
      summary = t.renderUnreadableSummary(componentName)
      unavailable.push(t.renderUnreadableUnavailable)
    }
    possibleRenderReason = t.renderReason
  } else if (parentCorrelation) {
    evidenceLevel = 'B'
    confidence = 'inferred'
    relatedEventIds.push(parentCorrelation.event.id)
    const parentName =
      parentCorrelation.event.componentName ?? target.parentComponentName ?? 'Parent'
    const lifecycleNote =
      parentCorrelation.mode === 'before-update'
        ? t.parentBeforeUpdate(parentName, componentName)
        : t.parentUpdatedAfterChild(parentName, componentName)
    correlations.push(`${lifecycleNote}.`)
    correlations.push(t.parentRelationship(String(target.parentComponentId)))
    if (timestampsClose(parentCorrelation.event, target)) {
      correlations.push(t.timingHint(TEMPORAL_HINT_MS))
    }
    inferences.push(t.parentInference)
    precedingObservableChange = `${lifecycleNote}.`
    possibleRenderReason = t.parentReason
    summary = t.parentSummary(componentName, parentName)
    unavailable.push(t.noDirectProp)
  } else if (piniaMutation) {
    evidenceLevel = 'B'
    confidence = 'inferred'
    relatedEventIds.push(piniaMutation.id)
    const storeId = String(piniaMutation.payload.storeId ?? 'store')
    const mutationType = String(piniaMutation.payload.type ?? 'mutation')
    facts.push(t.piniaFact(mutationType, storeId))
    correlations.push(t.piniaCorrelation(componentName, MAX_SEQUENCE_GAP))
    if (timestampsClose(piniaMutation, target)) {
      correlations.push(t.timingHint(TEMPORAL_HINT_MS))
    }
    inferences.push(t.piniaInference)
    precedingObservableChange = t.piniaPreceding(storeId, mutationType)
    possibleRenderReason = t.piniaReason
    summary = t.piniaSummary(componentName, storeId)
    unavailable.push(t.piniaUnavailable)
  } else {
    unavailable.push(t.noPropInWindow)
    unavailable.push(t.noRenderInWindow)
    unavailable.push(t.noParentCorrelation)
    unavailable.push(t.noPiniaInWindow)
  }

  if (renderTrigger && propChange) {
    relatedEventIds.push(renderTrigger.id)
    if (isReadableRenderTrigger(renderTrigger)) {
      facts.push(
        t.renderAlsoTriggered(
          String(renderTrigger.payload.key),
          String(renderTrigger.payload.triggerType ?? 'unknown'),
        ),
      )
    } else {
      unavailable.push(t.renderOmittedUnreadable)
    }
  } else if (!renderTrigger && evidenceLevel === 'A' && propChange) {
    unavailable.push(t.noRenderCaptured)
  } else if (!renderTrigger && evidenceLevel !== 'A') {
    unavailable.push(t.noRenderCaptured)
  }

  return {
    targetComponentId: componentId,
    targetComponentName: componentName,
    evidenceLevel,
    confidence,
    summary,
    whatHappened: t.whatHappened(componentName),
    precedingObservableChange,
    possibleRenderReason,
    unavailable,
    relatedEventIds,
    facts,
    correlations,
    inferences,
  }
}

function explanationRelevanceScore(
  explanation: Explanation,
  update: VuePilotEvent,
  events: VuePilotEvent[],
): number {
  let score = 0

  if (explanation.evidenceLevel === 'A') score += 100
  else if (explanation.evidenceLevel === 'B') score += 50

  const related = new Set(explanation.relatedEventIds)
  const hasPropChange = events.some(
    (event) =>
      related.has(event.id) &&
      event.type === 'component:prop-changed' &&
      event.componentId === explanation.targetComponentId,
  )
  if (hasPropChange) score += 40

  if (update.parentComponentId) score += 10
  score += update.sequence * 0.001

  return score
}

export function explainLatestInterestingUpdate(
  events: VuePilotEvent[],
  locale: Locale = getLocale(),
): Explanation | null {
  const updates = events.filter(
    (event) =>
      event.type === 'component:updated' &&
      event.componentName !== 'App' &&
      event.componentName !== 'SpikePanel' &&
      event.componentName !== 'Anonymous' &&
      Boolean(event.componentId),
  )

  let best: { explanation: Explanation; score: number } | null = null

  for (const update of updates) {
    const explanation = explainComponentUpdate(events, update.componentId!, locale)
    if (!explanation) continue
    const score = explanationRelevanceScore(explanation, update, events)
    if (!best || score > best.score) {
      best = { explanation, score }
    }
  }

  return best?.explanation ?? null
}
