import { beforeEach, describe, expect, it } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, nextTick, reactive, ref } from 'vue'
import { createVuePilotSpike, diffProps, traceStore } from '../src/vuepilot'
import { resetIdentityCounterForTests } from '../src/vuepilot/identity'

async function settle() {
  await nextTick()
  await flushPromises()
  await nextTick()
}

function propChangesFor(name: string) {
  return traceStore
    .getAll()
    .filter(
      (event) => event.type === 'component:prop-changed' && event.componentName === name,
    )
    .flatMap((event) => (event.payload.changes as Array<{ name: string; from: unknown; to: unknown }>) ?? [])
}

function updatesFor(name: string) {
  return traceStore
    .getAll()
    .filter((event) => event.type === 'component:updated' && event.componentName === name)
}

function unmountsFor(name: string) {
  return traceStore
    .getAll()
    .filter((event) => event.type === 'component:unmounted' && event.componentName === name)
}

describe('Phase 2 prop snapshot matrix', () => {
  beforeEach(() => {
    traceStore.clear()
    resetIdentityCounterForTests()
  })

  it('unit: shallow diff detects multi-key, undefined, add/remove; ignores same reference', () => {
    const shared = { n: 1 }
    expect(
      diffProps({ a: 1, b: 'x' }, { a: 2, b: 'y' }),
    ).toEqual([
      { name: 'a', from: 1, to: 2 },
      { name: 'b', from: 'x', to: 'y' },
    ])

    expect(diffProps({ value: 1 }, { value: undefined })).toEqual([
      { name: 'value', from: 1, to: undefined },
    ])

    expect(diffProps({ a: 1 }, { a: 1, b: 2 })).toEqual([
      { name: 'b', from: undefined, to: 2 },
    ])

    expect(diffProps({ a: 1, b: 2 }, { a: 1 })).toEqual([
      { name: 'b', from: 2, to: undefined },
    ])

    expect(diffProps({ obj: shared }, { obj: shared })).toEqual([])
  })

  it('observes multiple prop changes in one render', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const Child = defineComponent({
      name: 'MultiPropChild',
      props: {
        count: { type: Number, required: true },
        label: { type: String, required: true },
      },
      template: '<p>{{ count }}-{{ label }}</p>',
    })

    const Parent = defineComponent({
      name: 'MultiPropParent',
      components: { Child },
      setup() {
        const count = ref(0)
        const label = ref('a')
        function bump() {
          count.value += 1
          label.value = 'b'
        }
        return { count, label, bump }
      },
      template: '<div><Child :count="count" :label="label" /><button @click="bump">go</button></div>',
    })

    const wrapper = mount(Parent, {
      global: { plugins: [pinia, createVuePilotSpike({ pinia, devtools: false })] },
    })
    await settle()
    await wrapper.get('button').trigger('click')
    await settle()

    const changes = propChangesFor('MultiPropChild')
    expect(changes).toEqual(
      expect.arrayContaining([
        { name: 'count', from: 0, to: 1 },
        { name: 'label', from: 'a', to: 'b' },
      ]),
    )
  })

  it('observes object and array prop reference replacements', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const Child = defineComponent({
      name: 'RefChild',
      props: {
        meta: { type: Object, required: true },
        items: { type: Array, required: true },
      },
      template: '<p>{{ meta.id }}-{{ items.length }}</p>',
    })

    const Parent = defineComponent({
      name: 'RefParent',
      components: { Child },
      setup() {
        const meta = ref({ id: 1 })
        const items = ref([1])
        function replace() {
          meta.value = { id: 2 }
          items.value = [1, 2]
        }
        return { meta, items, replace }
      },
      template:
        '<div><Child :meta="meta" :items="items" /><button @click="replace">go</button></div>',
    })

    const wrapper = mount(Parent, {
      global: { plugins: [pinia, createVuePilotSpike({ pinia, devtools: false })] },
    })
    await settle()
    await wrapper.get('button').trigger('click')
    await settle()

    const changes = propChangesFor('RefChild')
    expect(changes.some((change) => change.name === 'meta')).toBe(true)
    expect(changes.some((change) => change.name === 'items')).toBe(true)
    expect(changes.find((change) => change.name === 'meta')?.to).toEqual({ id: 2 })
    expect(changes.find((change) => change.name === 'items')?.to).toEqual([1, 2])
  })

  it('does not observe same-reference object mutations as prop-changed', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const Child = defineComponent({
      name: 'SameRefChild',
      props: {
        meta: { type: Object, required: true },
      },
      template: '<p>{{ meta.n }}</p>',
    })

    const Parent = defineComponent({
      name: 'SameRefParent',
      components: { Child },
      setup() {
        const meta = reactive({ n: 1 })
        function mutate() {
          meta.n += 1
        }
        return { meta, mutate }
      },
      template: '<div><Child :meta="meta" /><button @click="mutate">go</button></div>',
    })

    const wrapper = mount(Parent, {
      global: { plugins: [pinia, createVuePilotSpike({ pinia, devtools: false })] },
    })
    await settle()
    await wrapper.get('button').trigger('click')
    await settle()

    expect(propChangesFor('SameRefChild')).toEqual([])
    // Child may still update because it read nested reactive state.
    expect(updatesFor('SameRefChild').length).toBeGreaterThan(0)
  })

  it('collapses multiple pre-render assignments into one observed transition', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const Child = defineComponent({
      name: 'BatchChild',
      props: { value: { type: Number, required: true } },
      template: '<p>{{ value }}</p>',
    })

    const Parent = defineComponent({
      name: 'BatchParent',
      components: { Child },
      setup() {
        const value = ref(0)
        function burst() {
          value.value = 1
          value.value = 2
          value.value = 3
        }
        return { value, burst }
      },
      template: '<div><Child :value="value" /><button @click="burst">go</button></div>',
    })

    const wrapper = mount(Parent, {
      global: { plugins: [pinia, createVuePilotSpike({ pinia, devtools: false })] },
    })
    await settle()
    await wrapper.get('button').trigger('click')
    await settle()

    const changes = propChangesFor('BatchChild').filter((change) => change.name === 'value')
    expect(changes).toHaveLength(1)
    expect(changes[0]).toEqual({ name: 'value', from: 0, to: 3 })
  })

  it('observes nested parent/child prop updates on the receiving child only', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const GrandChild = defineComponent({
      name: 'NestGrandChild',
      props: { value: { type: Number, required: true } },
      template: '<span>{{ value }}</span>',
    })

    const Mid = defineComponent({
      name: 'NestMid',
      components: { GrandChild },
      props: { value: { type: Number, required: true } },
      template: '<GrandChild :value="value" />',
    })

    const Root = defineComponent({
      name: 'NestRoot',
      components: { Mid },
      setup() {
        const value = ref(1)
        return { value }
      },
      template: '<div><Mid :value="value" /><button @click="value += 1">go</button></div>',
    })

    const wrapper = mount(Root, {
      global: { plugins: [pinia, createVuePilotSpike({ pinia, devtools: false })] },
    })
    await settle()
    await wrapper.get('button').trigger('click')
    await settle()

    expect(propChangesFor('NestMid')).toEqual([{ name: 'value', from: 1, to: 2 }])
    expect(propChangesFor('NestGrandChild')).toEqual([{ name: 'value', from: 1, to: 2 }])
    expect(propChangesFor('NestRoot')).toEqual([])
  })

  it('records unmount for conditional child and does not emit later prop-changed', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const Child = defineComponent({
      name: 'CondChild',
      props: { value: { type: Number, required: true } },
      template: '<p>{{ value }}</p>',
    })

    const Parent = defineComponent({
      name: 'CondParent',
      components: { Child },
      setup() {
        const show = ref(true)
        const value = ref(1)
        return { show, value }
      },
      template: `
        <div>
          <Child v-if="show" :value="value" />
          <button class="hide" @click="show = false">hide</button>
          <button class="bump" @click="value += 1">bump</button>
        </div>
      `,
    })

    const wrapper = mount(Parent, {
      global: { plugins: [pinia, createVuePilotSpike({ pinia, devtools: false })] },
    })
    await settle()
    await wrapper.get('button.hide').trigger('click')
    await settle()

    expect(unmountsFor('CondChild').length).toBe(1)
    const afterUnmount = propChangesFor('CondChild').length

    await wrapper.get('button.bump').trigger('click')
    await settle()

    expect(propChangesFor('CondChild').length).toBe(afterUnmount)
  })

  it('observes transitions to and from undefined prop values', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const Child = defineComponent({
      name: 'UndefChild',
      props: {
        note: { type: String, required: false },
      },
      template: '<p>{{ note }}</p>',
    })

    const Parent = defineComponent({
      name: 'UndefParent',
      components: { Child },
      setup() {
        const note = ref<string | undefined>('hello')
        function clear() {
          note.value = undefined
        }
        function restore() {
          note.value = 'again'
        }
        return { note, clear, restore }
      },
      template: `
        <div>
          <Child :note="note" />
          <button class="clear" @click="clear">clear</button>
          <button class="restore" @click="restore">restore</button>
        </div>
      `,
    })

    const wrapper = mount(Parent, {
      global: { plugins: [pinia, createVuePilotSpike({ pinia, devtools: false })] },
    })
    await settle()
    await wrapper.get('button.clear').trigger('click')
    await settle()
    await wrapper.get('button.restore').trigger('click')
    await settle()

    const noteChanges = propChangesFor('UndefChild').filter((change) => change.name === 'note')
    expect(noteChanges[0]).toEqual({ name: 'note', from: 'hello', to: undefined })
    expect(noteChanges[1]).toEqual({ name: 'note', from: undefined, to: 'again' })
  })

  it('observes declared prop keys becoming present or absent via undefined', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const Child = defineComponent({
      name: 'KeyChild',
      props: {
        title: { type: String, required: false },
        count: { type: Number, required: false },
      },
      template: '<p>{{ title }}-{{ count }}</p>',
    })

    const Parent = defineComponent({
      name: 'KeyParent',
      components: { Child },
      setup() {
        const bag = ref<Record<string, unknown>>({ title: 't', count: 1 })
        function dropCount() {
          bag.value = { title: 't' }
        }
        function addExtra() {
          bag.value = { title: 't', count: 2 }
        }
        return { bag, dropCount, addExtra }
      },
      template: `
        <div>
          <Child v-bind="bag" />
          <button class="drop" @click="dropCount">drop</button>
          <button class="add" @click="addExtra">add</button>
        </div>
      `,
    })

    const wrapper = mount(Parent, {
      global: { plugins: [pinia, createVuePilotSpike({ pinia, devtools: false })] },
    })
    await settle()
    await wrapper.get('button.drop').trigger('click')
    await settle()

    const afterDrop = propChangesFor('KeyChild')
    expect(afterDrop.some((change) => change.name === 'count' && change.to === undefined)).toBe(
      true,
    )

    await wrapper.get('button.add').trigger('click')
    await settle()

    const afterAdd = propChangesFor('KeyChild')
    expect(afterAdd.some((change) => change.name === 'count' && change.to === 2)).toBe(true)
  })
})
