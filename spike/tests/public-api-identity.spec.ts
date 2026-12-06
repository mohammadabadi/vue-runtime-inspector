import { beforeEach, describe, expect, it } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, nextTick, ref } from 'vue'
import {
  createVuePilotSpike,
  getComponentId,
  traceStore,
} from '../src/vuepilot'
import { resetIdentityCounterForTests } from '../src/vuepilot/identity'

async function settle() {
  await nextTick()
  await flushPromises()
  await nextTick()
}

describe('Phase 1 public API identity', () => {
  beforeEach(() => {
    traceStore.clear()
    resetIdentityCounterForTests()
  })

  it('assigns stable WeakMap ids without using instance.$.uid', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const Child = defineComponent({
      name: 'IdentityChild',
      props: { value: { type: Number, required: true } },
      template: '<p>{{ value }}</p>',
    })

    const Parent = defineComponent({
      name: 'IdentityParent',
      components: { Child },
      setup() {
        const value = ref(1)
        return { value }
      },
      template: '<Child :value="value" /><button type="button" @click="value += 1">inc</button>',
    })

    const wrapper = mount(Parent, {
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

    await settle()

    const mountEvents = traceStore
      .getAll()
      .filter((event) => event.type === 'component:mounted' && event.componentName === 'IdentityChild')
    expect(mountEvents).toHaveLength(1)
    const childId = mountEvents[0]!.componentId
    expect(childId).toMatch(/^IdentityChild#\d+$/)

    await wrapper.get('button').trigger('click')
    await settle()

    const updateEvents = traceStore
      .getAll()
      .filter(
        (event) =>
          event.type === 'component:updated' && event.componentName === 'IdentityChild',
      )
    expect(updateEvents.length).toBeGreaterThan(0)
    expect(updateEvents.every((event) => event.componentId === childId)).toBe(true)

    const childVm = wrapper.findComponent(Child).vm
    expect(getComponentId(childVm)).toBe(childId)
  })

  it('gives distinct WeakMap ids to distinct component instances', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const Child = defineComponent({
      name: 'TwinChild',
      template: '<span>twin</span>',
    })
    const Parent = defineComponent({
      name: 'TwinParent',
      components: { Child },
      template: '<Child /><Child />',
    })

    mount(Parent, {
      global: {
        plugins: [pinia, createVuePilotSpike({ pinia, devtools: false })],
      },
    })
    await settle()

    const ids = traceStore
      .getAll()
      .filter((event) => event.type === 'component:mounted' && event.componentName === 'TwinChild')
      .map((event) => event.componentId)

    expect(ids).toHaveLength(2)
    expect(ids[0]).not.toBe(ids[1])
  })

  it('records parent ids via mount-stack (not $parent WeakMap keying)', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const Child = defineComponent({
      name: 'LinkChild',
      template: '<span>child</span>',
    })
    const Parent = defineComponent({
      name: 'LinkParent',
      components: { Child },
      template: '<Child />',
    })

    mount(Parent, {
      global: {
        plugins: [pinia, createVuePilotSpike({ pinia, devtools: false })],
      },
    })
    await settle()

    const childMount = traceStore
      .getAll()
      .find((event) => event.type === 'component:mounted' && event.componentName === 'LinkChild')
    const parentMount = traceStore
      .getAll()
      .find((event) => event.type === 'component:mounted' && event.componentName === 'LinkParent')

    expect(childMount?.parentComponentName).toBe('LinkParent')
    expect(childMount?.parentComponentId).toBe(parentMount?.componentId)
  })
})
