import { describe, expect, it } from 'vitest'
import { explainLatestInterestingUpdate } from '../src/vuepilot/explain'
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

describe('latest explanation preference', () => {
  it('prefers ChildPanel prop-change over later ParentPanel render trigger', () => {
    const events: VuePilotEvent[] = [
      event({
        id: 'p-rt',
        type: 'reactivity:triggered',
        sequence: 4,
        timestamp: 4,
        componentId: 'ParentPanel#2',
        componentName: 'ParentPanel',
        payload: { key: 'value', triggerType: 'set' },
      }),
      event({
        id: 'p-bu',
        type: 'component:before-update',
        sequence: 5,
        timestamp: 5,
        componentId: 'ParentPanel#2',
        componentName: 'ParentPanel',
      }),
      event({
        id: 'c-rt',
        type: 'reactivity:triggered',
        sequence: 6,
        timestamp: 6,
        componentId: 'ChildPanel#1',
        componentName: 'ChildPanel',
        payload: { key: 'count', triggerType: 'set' },
      }),
      event({
        id: 'c-bu',
        type: 'component:before-update',
        sequence: 7,
        timestamp: 7,
        componentId: 'ChildPanel#1',
        componentName: 'ChildPanel',
        parentComponentId: 'ParentPanel#2',
        parentComponentName: 'ParentPanel',
      }),
      event({
        id: 'c-prop',
        type: 'component:prop-changed',
        sequence: 8,
        timestamp: 8,
        componentId: 'ChildPanel#1',
        componentName: 'ChildPanel',
        parentComponentId: 'ParentPanel#2',
        parentComponentName: 'ParentPanel',
        payload: { changes: [{ name: 'count', from: 0, to: 1 }] },
      }),
      event({
        id: 'c-up',
        type: 'component:updated',
        sequence: 9,
        timestamp: 9,
        componentId: 'ChildPanel#1',
        componentName: 'ChildPanel',
        parentComponentId: 'ParentPanel#2',
        parentComponentName: 'ParentPanel',
      }),
      event({
        id: 'p-up',
        type: 'component:updated',
        sequence: 10,
        timestamp: 10,
        componentId: 'ParentPanel#2',
        componentName: 'ParentPanel',
      }),
    ]

    const explanation = explainLatestInterestingUpdate(events)
    expect(explanation?.targetComponentName).toBe('ChildPanel')
    expect(explanation?.evidenceLevel).toBe('A')
    expect(explanation?.summary).toMatch(/prop change/i)
    expect(explanation?.summary).not.toMatch(/ParentPanel updated after an observed render trigger/i)
  })
})
