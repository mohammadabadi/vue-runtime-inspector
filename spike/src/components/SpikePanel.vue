<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  explainLatestInterestingUpdate,
  getExplainMessages,
  getLocale,
  getLocaleDir,
  LOCALE_OPTIONS,
  setLocale,
  subscribeLocale,
  traceStore,
  type Explanation,
  type Locale,
  type VuePilotEvent,
} from '../vuepilot'

defineOptions({ name: 'SpikePanel' })

const events = ref<VuePilotEvent[]>([])
const explanation = ref<Explanation | null>(null)
const locale = ref<Locale>(getLocale())

const ui = computed(() => getExplainMessages(locale.value).ui)
const dir = computed(() => getLocaleDir(locale.value))

let unsubscribeStore = () => {}
let unsubscribeLocale = () => {}

function refreshExplanation() {
  explanation.value = explainLatestInterestingUpdate(events.value, locale.value)
}

function onLocaleChange(next: string) {
  setLocale(next as Locale)
}

onMounted(() => {
  unsubscribeStore = traceStore.subscribe((next) => {
    events.value = next
    refreshExplanation()
  })
  unsubscribeLocale = subscribeLocale((next) => {
    locale.value = next
    refreshExplanation()
  })
})

onUnmounted(() => {
  unsubscribeStore()
  unsubscribeLocale()
})

watch(locale, refreshExplanation)

const recent = computed(() => [...events.value].slice(-12).reverse())
</script>

<template>
  <aside class="panel" :dir="dir" :lang="locale">
    <header>
      <div class="header-row">
        <div>
          <h2>{{ ui.title }}</h2>
          <p>{{ ui.subtitle }}</p>
        </div>
        <label class="lang">
          <span>{{ ui.language }}</span>
          <select :value="locale" @change="onLocaleChange(($event.target as HTMLSelectElement).value)">
            <option v-for="option in LOCALE_OPTIONS" :key="option.id" :value="option.id">
              {{ option.label }}
            </option>
          </select>
        </label>
      </div>
    </header>

    <section v-if="explanation" class="explanation">
      <h3>{{ ui.whyUpdate }}</h3>
      <p class="summary">{{ explanation.summary }}</p>
      <dl>
        <div>
          <dt>{{ ui.evidence }}</dt>
          <dd>Level {{ explanation.evidenceLevel }} / {{ explanation.confidence }}</dd>
        </div>
        <div>
          <dt>{{ ui.whatHappened }}</dt>
          <dd>{{ explanation.whatHappened }}</dd>
        </div>
        <div>
          <dt>{{ ui.precedingChange }}</dt>
          <dd>{{ explanation.precedingObservableChange }}</dd>
        </div>
        <div>
          <dt>{{ ui.possibleReason }}</dt>
          <dd>{{ explanation.possibleRenderReason }}</dd>
        </div>
      </dl>

      <div v-if="explanation.facts.length" class="group">
        <h4>{{ ui.facts }}</h4>
        <ul>
          <li v-for="item in explanation.facts" :key="item">{{ item }}</li>
        </ul>
      </div>
      <div v-if="explanation.correlations.length" class="group">
        <h4>{{ ui.correlations }}</h4>
        <ul>
          <li v-for="item in explanation.correlations" :key="item">{{ item }}</li>
        </ul>
      </div>
      <div v-if="explanation.inferences.length" class="group">
        <h4>{{ ui.inferences }}</h4>
        <ul>
          <li v-for="item in explanation.inferences" :key="item">{{ item }}</li>
        </ul>
      </div>
      <div v-if="explanation.unavailable.length" class="group">
        <h4>{{ ui.unavailable }}</h4>
        <ul>
          <li v-for="item in explanation.unavailable" :key="item">{{ item }}</li>
        </ul>
      </div>
    </section>

    <section v-else class="explanation empty">
      <p>{{ ui.empty }}</p>
    </section>

    <section class="timeline">
      <h3>{{ ui.recentEvents(events.length) }}</h3>
      <ol>
        <li v-for="event in recent" :key="event.id">
          <strong>{{ event.type }}</strong>
          <span v-if="event.componentName"> · {{ event.componentName }}</span>
          <span class="meta">#{{ event.sequence }} · {{ event.metadata.confidence }}</span>
        </li>
      </ol>
    </section>
  </aside>
</template>

<style scoped>
.panel {
  border: 1px solid #334155;
  background: #0f172a;
  color: #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  display: grid;
  gap: 16px;
}
.header-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: start;
}
.lang {
  display: grid;
  gap: 4px;
  font-size: 12px;
  color: #94a3b8;
  min-width: 120px;
}
.lang select {
  border: 1px solid #475569;
  background: #1e293b;
  color: #e2e8f0;
  border-radius: 6px;
  padding: 6px 8px;
}
header h2,
.explanation h3,
.timeline h3,
.group h4 {
  margin: 0 0 6px;
}
header p,
.summary,
dd,
li {
  margin: 0;
  line-height: 1.4;
}
.explanation,
.timeline {
  display: grid;
  gap: 8px;
}
dl {
  display: grid;
  gap: 8px;
}
dt {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #94a3b8;
}
.group ul,
.timeline ol {
  margin: 0;
  padding-inline-start: 18px;
}
.meta {
  color: #94a3b8;
  font-size: 12px;
}
.empty {
  color: #94a3b8;
}
</style>
