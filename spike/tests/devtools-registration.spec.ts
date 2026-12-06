import { beforeEach, describe, expect, it } from 'vitest'
import { createApp, defineComponent, nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { createVuePilotSpike, traceStore, type VuePilotSpikeHandle } from '../src/vuepilot'
import { resetIdentityCounterForTests } from '../src/vuepilot/identity'

describe('Phase 4 DevTools registration (code-level)', () => {
  beforeEach(() => {
    traceStore.clear()
    resetIdentityCounterForTests()
  })

  it('registers via setupDevToolsPlugin without throwing', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    const App = defineComponent({
      name: 'DevtoolsHost',
      template: '<p>host</p>',
    })

    const app = createApp(App)
    app.use(pinia)
    app.use(
      createVuePilotSpike({
        pinia,
        devtools: true,
      }),
    )

    const root = document.createElement('div')
    document.body.appendChild(root)
    app.mount(root)

    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 50))

    const handle = (
      app as unknown as { __vuePilotSpikeInstalled?: VuePilotSpikeHandle }
    ).__vuePilotSpikeInstalled

    expect(handle).toBeTruthy()
    expect(handle!.devtools.available).toBe(true)
    expect(handle!.devtools.reason).toMatch(/inspector \+ timeline/i)

    app.unmount()
    root.remove()
  })
})
