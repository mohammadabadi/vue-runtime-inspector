import { beforeEach, describe, expect, it } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, nextTick } from 'vue'
import ParentPanel from '../src/components/ParentPanel.vue'
import {
  createVuePilotSpike,
  explainComponentUpdate,
  explainLatestInterestingUpdate,
  traceStore,
} from '../src/vuepilot'

async function settle() {
  await nextTick()
  await flushPromises()
  await nextTick()
}

function mountScenario() {
  const pinia = createPinia()
  setActivePinia(pinia)

  const Host = defineComponent({
    name: 'Host',
    components: { ParentPanel },
    template: '<ParentPanel />',
  })

  return mount(Host, {
    global: {
      plugins: [
        pinia,
        createVuePilotSpike({
          pinia,
          devtools: false,
        }),
      ],
    },
  })
}

describe('VuePilot technical spike killer workflow', () => {
  beforeEach(() => {
    traceStore.clear()
  })

  it('identifies components and records mount events', async () => {
    mountScenario()
    await settle()

    const events = traceStore.getAll()
    const mounts = events.filter((event) => event.type === 'component:mounted')
    const names = mounts.map((event) => event.componentName)

    expect(names).toContain('ParentPanel')
    expect(names).toContain('ChildPanel')
  })

  it('captures Level A prop changes with previous and next values', async () => {
    const wrapper = mountScenario()
    await settle()

    await wrapper.get('button').trigger('click')
    await settle()

    const events = traceStore.getAll()
    const propEvents = events.filter(
      (event) =>
        event.type === 'component:prop-changed' && event.componentName === 'ChildPanel',
    )

    expect(propEvents.length).toBeGreaterThan(0)
    const changes = propEvents[0]!.payload.changes as Array<{
      name: string
      from: unknown
      to: unknown
    }>
    expect(changes).toEqual([{ name: 'count', from: 0, to: 1 }])

    const child = events.find(
      (event) => event.type === 'component:updated' && event.componentName === 'ChildPanel',
    )
    expect(child?.componentId).toBeTruthy()

    const explanation = explainComponentUpdate(events, child!.componentId!)
    expect(explanation?.evidenceLevel).toBe('A')
    expect(explanation?.confidence).toBe('exact')
    expect(explanation?.summary).toMatch(/observed prop change/i)
    expect(explanation?.facts.length).toBeGreaterThan(0)
  })

  it('captures Pinia mutations and explains the following child update', async () => {
    const wrapper = mountScenario()
    await settle()

    const buttons = wrapper.findAll('button')
    await buttons[1]!.trigger('click')
    await settle()

    const events = traceStore.getAll()
    expect(events.some((event) => event.type === 'pinia:mutation')).toBe(true)

    // Without renderTriggered, Pinia→component is correlation-only (Level B).
    const withoutTriggers = events.filter((event) => event.type !== 'reactivity:triggered')
    const correlated = explainLatestInterestingUpdate(withoutTriggers)
    expect(correlated).not.toBeNull()
    expect(correlated?.evidenceLevel).toBe('B')
    expect(correlated?.summary).toMatch(/Pinia/i)
    expect(correlated?.summary).toMatch(/Correlation only/i)
    expect(correlated?.facts.join(' ')).toMatch(/Pinia/)
    expect(correlated?.correlations.length).toBeGreaterThan(0)
    expect(correlated?.inferences.length).toBeGreaterThan(0)

    // With renderTriggered present, same-component trigger may legitimately raise Level A.
    const withTriggers = explainLatestInterestingUpdate(events)
    expect(withTriggers).not.toBeNull()
    expect(['A', 'B']).toContain(withTriggers!.evidenceLevel)
  })

  it('records runtime errors through errorHandler', async () => {
    const wrapper = mountScenario()
    await settle()

    const buttons = wrapper.findAll('button')
    await buttons[2]!.trigger('click')
    await settle()

    const errorEvents = traceStore.getAll().filter((event) => event.type === 'runtime:error')
    expect(errorEvents.length).toBeGreaterThan(0)
    expect(String(errorEvents[0]!.payload.message)).toMatch(/intentional runtime error/i)
  })

  it('can fall back to Level B parent/child correlation without prop events', async () => {
    const wrapper = mountScenario()
    await settle()

    await wrapper.get('button').trigger('click')
    await settle()

    const filtered = traceStore
      .getAll()
      .filter(
        (event) =>
          event.type !== 'component:prop-changed' &&
          event.type !== 'reactivity:triggered',
      )

    const child = [...filtered]
      .reverse()
      .find(
        (event) =>
          event.type === 'component:updated' && event.componentName === 'ChildPanel',
      )
    expect(child?.componentId).toBeTruthy()
    expect(child?.parentComponentId).toBeTruthy()

    const parentBefore = filtered.find(
      (event) =>
        event.type === 'component:before-update' &&
        event.componentId === child!.parentComponentId,
    )
    expect(parentBefore).toBeTruthy()

    const explanation = explainComponentUpdate(filtered, child!.componentId!)
    expect(explanation?.evidenceLevel).toBe('B')
    expect(explanation?.confidence).toBe('inferred')
    expect(explanation?.correlations.length).toBeGreaterThan(0)
    expect(explanation?.summary).toMatch(/Correlation only|correlation with/i)
  })

  it('produces explanations more useful than a raw event type list', async () => {
    const wrapper = mountScenario()
    await settle()
    await wrapper.get('button').trigger('click')
    await settle()

    const events = traceStore.getAll()
    const raw = events.map((event) => event.type).join(', ')
    const explanation = explainLatestInterestingUpdate(events)

    expect(explanation).not.toBeNull()
    expect(explanation!.summary.length).toBeGreaterThan(raw.split(',')[0]!.length)
    expect(explanation!.whatHappened).toBeTruthy()
    expect(explanation!.precedingObservableChange).toBeTruthy()
    expect(explanation!.possibleRenderReason).toBeTruthy()
    expect(['A', 'B', 'C']).toContain(explanation!.evidenceLevel)
  })
})
