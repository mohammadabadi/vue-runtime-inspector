import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { createVuePilotSpike } from './vuepilot'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(
  createVuePilotSpike({
    pinia,
    devtools: true,
  }),
)

app.mount('#app')
