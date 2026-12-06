<script setup lang="ts">
import { ref } from 'vue'
import ChildPanel from './ChildPanel.vue'
import { useDemoStore } from '../stores/demo'

defineOptions({ name: 'ParentPanel' })

const count = ref(0)
const store = useDemoStore()
const boom = ref(false)

function changeProp() {
  count.value += 1
}

function mutatePinia() {
  store.bump(`tick-${store.ticks + 1}`)
}

function triggerError() {
  boom.value = true
}

function fail(): string {
  throw new Error('VuePilot spike intentional runtime error')
}
</script>

<template>
  <section class="parent">
    <h1>ParentPanel</h1>
    <div class="actions">
      <button type="button" @click="changeProp">Change Prop</button>
      <button type="button" @click="mutatePinia">Mutate Pinia</button>
      <button type="button" class="danger" @click="triggerError">Trigger Error</button>
    </div>
    <ChildPanel :count="count" />
    <p v-if="boom">{{ fail() }}</p>
  </section>
</template>

<style scoped>
.parent {
  display: grid;
  gap: 12px;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
button {
  border: 1px solid #0f766e;
  background: #0f766e;
  color: white;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
}
button.danger {
  border-color: #b91c1c;
  background: #b91c1c;
}
</style>
