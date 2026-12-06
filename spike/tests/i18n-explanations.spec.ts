import { describe, expect, it } from 'vitest'
import { explainComponentUpdate } from '../src/vuepilot/explain'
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

const propUpdateEvents: VuePilotEvent[] = [
  event({
    id: 'prop',
    type: 'component:prop-changed',
    sequence: 1,
    timestamp: 1,
    componentId: 'ChildPanel#1',
    componentName: 'ChildPanel',
    payload: { changes: [{ name: 'count', from: 0, to: 1 }] },
  }),
  event({
    id: 'up',
    type: 'component:updated',
    sequence: 2,
    timestamp: 2,
    componentId: 'ChildPanel#1',
    componentName: 'ChildPanel',
    parentComponentId: 'ParentPanel#2',
  }),
]

describe('explanation locales', () => {
  it('renders English prop explanations', () => {
    const explanation = explainComponentUpdate(propUpdateEvents, 'ChildPanel#1', 'en')
    expect(explanation?.summary).toMatch(/updated after an observed prop change/i)
    expect(explanation?.facts[1]).toMatch(/Observed prop change/)
  })

  it('renders Persian prop explanations', () => {
    const explanation = explainComponentUpdate(propUpdateEvents, 'ChildPanel#1', 'fa')
    expect(explanation?.summary).toContain('پس از مشاهدهٔ تغییر prop')
    expect(explanation?.facts[0]).toContain('چرخهٔ به‌روزرسانی')
    expect(explanation?.whatHappened).toContain('دوباره رندر شد')
  })

  it('renders Chinese prop explanations', () => {
    const explanation = explainComponentUpdate(propUpdateEvents, 'ChildPanel#1', 'zh')
    expect(explanation?.summary).toContain('在观察到 prop 变化后更新')
    expect(explanation?.facts[0]).toContain('完成了一次组件更新周期')
    expect(explanation?.whatHappened).toContain('重新渲染了')
  })
})
