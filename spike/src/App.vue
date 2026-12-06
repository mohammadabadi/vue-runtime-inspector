<script setup lang="ts">
import ParentPanel from './components/ParentPanel.vue'
import SpikePanel from './components/SpikePanel.vue'

defineOptions({ name: 'App' })
</script>

<template>
  <main class="layout">
    <div class="scenario">
      <p class="eyebrow">VuePilot Technical Spike</p>
      <h1>Killer workflow playground</h1>
      <p class="lead">
        Mount → change prop → mutate Pinia → observe child update → trigger error → read contextual
        explanation.
      </p>
      <ParentPanel />
    </div>
    <SpikePanel />
  </main>
</template>

<style>
:root {
  font-family: "Segoe UI", "Helvetica Neue", sans-serif;
  color: #0f172a;
  background: linear-gradient(180deg, #ecfeff 0%, #f8fafc 40%, #e2e8f0 100%);
}
body {
  margin: 0;
}
#app {
  min-height: 100vh;
}
.layout {
  max-width: 1100px;
  margin: 0 auto;
  padding: 32px 20px 48px;
  display: grid;
  gap: 20px;
  grid-template-columns: 1.1fr 0.9fr;
}
@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
.scenario {
  display: grid;
  gap: 12px;
  align-content: start;
}
.eyebrow {
  margin: 0;
  color: #0f766e;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 12px;
}
h1 {
  margin: 0;
  font-size: 2rem;
}
.lead {
  margin: 0 0 8px;
  color: #334155;
}
</style>
