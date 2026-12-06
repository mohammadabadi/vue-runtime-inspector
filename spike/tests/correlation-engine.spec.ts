import { describe, expect, it } from 'vitest'
import {
  explainComponentUpdate,
  MAX_SEQUENCE_GAP,
  TEMPORAL_HINT_MS,
} from '../src/vuepilot/explain'
import type { VuePilotEvent } from '../src/vuepilot'

function event(
  partial: Partial<VuePilotEvent> &
    Pick<VuePilotEvent, 'id' | 'type' | 'sequence' | 'timestamp'>,
): VuePilotEvent {
  return {
    appId: 'test',
    payload: {},
    metadata: { adapter: 'test', confidence: 'exact' },
    ...partial,
  }
}

describe('Phase 3 correlation engine', () => {
  it('uses parent lifecycle + parentComponentId for Level B, not time alone', () => {
    const events: VuePilotEvent[] = [
      event({
        id: 'p-bu',
        type: 'component:before-update',
        sequence: 1,
        timestamp: 100,
        componentId: 'Parent#1',
        componentName: 'Parent',
      }),
      event({
        id: 'c-up',
        type: 'component:updated',
        sequence: 2,
        timestamp: 100.2,
        componentId: 'Child#1',
        componentName: 'Child',
        parentComponentId: 'Parent#1',
        parentComponentName: 'Parent',
      }),
    ]

    const explanation = explainComponentUpdate(events, 'Child#1')
    expect(explanation?.evidenceLevel).toBe('B')
    expect(explanation?.confidence).toBe('inferred')
    expect(explanation?.correlations.join(' ')).toMatch(/parentComponentId=Parent#1/)
    expect(explanation?.summary).toMatch(/Correlation only/i)
    expect(explanation?.correlations.join(' ')).toMatch(
      new RegExp(`within ${TEMPORAL_HINT_MS}ms \\(not used as proof\\)`),
    )
  })

  it('does not create Level B from time proximity of unrelated siblings', () => {
    const events: VuePilotEvent[] = [
      event({
        id: 'a-up',
        type: 'component:updated',
        sequence: 1,
        timestamp: 50,
        componentId: 'SiblingA#1',
        componentName: 'SiblingA',
        parentComponentId: 'Root#1',
      }),
      event({
        id: 'b-up',
        type: 'component:updated',
        sequence: 2,
        timestamp: 50.5,
        componentId: 'SiblingB#1',
        componentName: 'SiblingB',
        parentComponentId: 'Root#1',
      }),
    ]

    const explanation = explainComponentUpdate(events, 'SiblingB#1')
    expect(explanation?.evidenceLevel).toBe('C')
    expect(explanation?.correlations).toEqual([])
  })

  it('does not treat a close timestamp alone as causation for a non-parent event', () => {
    const events: VuePilotEvent[] = [
      event({
        id: 'stranger-bu',
        type: 'component:before-update',
        sequence: 1,
        timestamp: 10,
        componentId: 'Stranger#1',
        componentName: 'Stranger',
      }),
      event({
        id: 'c-up',
        type: 'component:updated',
        sequence: 2,
        timestamp: 10.1,
        componentId: 'Child#1',
        componentName: 'Child',
        parentComponentId: 'Parent#1',
        parentComponentName: 'Parent',
      }),
    ]

    const explanation = explainComponentUpdate(events, 'Child#1')
    expect(explanation?.evidenceLevel).toBe('C')
    expect(explanation?.relatedEventIds).not.toContain('stranger-bu')
  })

  it('ignores parent activity outside the sequence gap even if timestamps are close', () => {
    const events: VuePilotEvent[] = [
      event({
        id: 'p-bu-old',
        type: 'component:before-update',
        sequence: 1,
        timestamp: 1000,
        componentId: 'Parent#1',
        componentName: 'Parent',
      }),
      event({
        id: 'c-up',
        type: 'component:updated',
        sequence: 1 + MAX_SEQUENCE_GAP + 1,
        timestamp: 1000.2,
        componentId: 'Child#1',
        componentName: 'Child',
        parentComponentId: 'Parent#1',
        parentComponentName: 'Parent',
      }),
    ]

    const explanation = explainComponentUpdate(events, 'Child#1')
    expect(explanation?.evidenceLevel).toBe('C')
  })

  it('keeps same-component prop changes at Level A exact', () => {
    const events: VuePilotEvent[] = [
      event({
        id: 'prop',
        type: 'component:prop-changed',
        sequence: 1,
        timestamp: 1,
        componentId: 'Child#1',
        componentName: 'Child',
        payload: { changes: [{ name: 'n', from: 0, to: 1 }] },
      }),
      event({
        id: 'c-up',
        type: 'component:updated',
        sequence: 2,
        timestamp: 2,
        componentId: 'Child#1',
        componentName: 'Child',
        parentComponentId: 'Parent#1',
      }),
    ]

    const explanation = explainComponentUpdate(events, 'Child#1')
    expect(explanation?.evidenceLevel).toBe('A')
    expect(explanation?.confidence).toBe('exact')
    expect(explanation?.facts.join(' ')).toMatch(/prop change/i)
  })

  it('treats Pinia-only links as Level B correlation, not proven causation', () => {
    const events: VuePilotEvent[] = [
      event({
        id: 'pinia',
        type: 'pinia:mutation',
        sequence: 1,
        timestamp: 5,
        payload: { storeId: 'demo', type: 'direct' },
      }),
      event({
        id: 'c-up',
        type: 'component:updated',
        sequence: 2,
        timestamp: 6,
        componentId: 'Child#1',
        componentName: 'Child',
      }),
    ]

    const explanation = explainComponentUpdate(events, 'Child#1')
    expect(explanation?.evidenceLevel).toBe('B')
    expect(explanation?.confidence).toBe('inferred')
    expect(explanation?.facts.join(' ')).toMatch(/Pinia/)
    expect(explanation?.correlations.join(' ')).toMatch(/sequence/)
    expect(explanation?.summary).toMatch(/Correlation only/i)
  })

  it('supports child-first parent updated ordering as lifecycle correlation', () => {
    const events: VuePilotEvent[] = [
      event({
        id: 'c-up',
        type: 'component:updated',
        sequence: 1,
        timestamp: 20,
        componentId: 'Child#1',
        componentName: 'Child',
        parentComponentId: 'Parent#1',
        parentComponentName: 'Parent',
      }),
      event({
        id: 'p-up',
        type: 'component:updated',
        sequence: 2,
        timestamp: 20.4,
        componentId: 'Parent#1',
        componentName: 'Parent',
      }),
    ]

    const explanation = explainComponentUpdate(events, 'Child#1')
    expect(explanation?.evidenceLevel).toBe('B')
    expect(explanation?.correlations.join(' ')).toMatch(/child-first lifecycle order/i)
  })
})
