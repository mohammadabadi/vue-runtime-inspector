import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useDemoStore = defineStore('demo', () => {
  const label = ref('idle')
  const ticks = ref(0)

  function bump(nextLabel = 'bumped') {
    ticks.value += 1
    label.value = nextLabel
  }

  return { label, ticks, bump }
})
