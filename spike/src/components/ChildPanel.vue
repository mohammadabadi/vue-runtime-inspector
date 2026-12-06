<script setup lang="ts">
import { computed } from 'vue'
import { useDemoStore } from '../stores/demo'

defineOptions({ name: 'ChildPanel' })

const props = defineProps<{
  count: number
}>()

const store = useDemoStore()

const summary = computed(
  () => `count=${props.count}, store="${store.label}", ticks=${store.ticks}`,
)
</script>

<template>
  <section class="child">
    <h2>ChildPanel</h2>
    <p>{{ summary }}</p>
  </section>
</template>

<style scoped>
.child {
  border: 1px solid #cbd5e1;
  padding: 12px;
  border-radius: 8px;
  background: #f8fafc;
}
</style>
