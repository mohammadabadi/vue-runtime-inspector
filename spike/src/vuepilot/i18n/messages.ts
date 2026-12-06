import type { Locale } from './types'

export interface ExplainMessages {
  updateCycle: (componentName: string) => string
  noRelatedChange: string
  unknownReason: string
  unknownSummary: (componentName: string) => string
  whatHappened: (componentName: string) => string
  oneOrMoreProps: string
  propFact: (componentName: string, changeText: string) => string
  propPreceding: (changeText: string) => string
  propReason: string
  propSummary: (componentName: string, changeText: string) => string
  renderTriggered: (key: string, triggerType: string) => string
  renderAlsoTriggered: (key: string, triggerType: string) => string
  renderPreceding: (key: string) => string
  renderSummary: (componentName: string) => string
  renderUnreadableFact: string
  renderUnreadablePreceding: string
  renderUnreadableSummary: (componentName: string) => string
  renderUnreadableUnavailable: string
  renderReason: string
  parentBeforeUpdate: (parentName: string, componentName: string) => string
  parentUpdatedAfterChild: (parentName: string, componentName: string) => string
  parentRelationship: (parentComponentId: string) => string
  timingHint: (ms: number) => string
  parentInference: string
  parentReason: string
  parentSummary: (componentName: string, parentName: string) => string
  noDirectProp: string
  piniaFact: (mutationType: string, storeId: string) => string
  piniaCorrelation: (componentName: string, gap: number) => string
  piniaInference: string
  piniaPreceding: (storeId: string, mutationType: string) => string
  piniaReason: string
  piniaSummary: (componentName: string, storeId: string) => string
  piniaUnavailable: string
  noPropInWindow: string
  noRenderInWindow: string
  noParentCorrelation: string
  noPiniaInWindow: string
  renderOmittedUnreadable: string
  noRenderCaptured: string
  ui: {
    title: string
    subtitle: string
    language: string
    whyUpdate: string
    evidence: string
    whatHappened: string
    precedingChange: string
    possibleReason: string
    facts: string
    correlations: string
    inferences: string
    unavailable: string
    empty: string
    recentEvents: (count: number) => string
  }
}

const en: ExplainMessages = {
  updateCycle: (componentName) => `${componentName} completed a component update cycle.`,
  noRelatedChange:
    'No sufficiently related preceding change was found using sequence and relationship rules.',
  unknownReason: 'The reason could not be determined from the available runtime information.',
  unknownSummary: (componentName) =>
    `${componentName} updated, but this session does not provide enough information to explain why.`,
  whatHappened: (componentName) => `${componentName} re-rendered (component:updated).`,
  oneOrMoreProps: 'one or more props',
  propFact: (componentName, changeText) =>
    `Observed prop change on ${componentName}: ${changeText}.`,
  propPreceding: (changeText) => `Directly observed prop change: ${changeText}.`,
  propReason: 'A prop change can invalidate dependent render output for this component.',
  propSummary: (componentName, changeText) =>
    `${componentName} updated after an observed prop change (${changeText}).`,
  renderTriggered: (key, triggerType) =>
    `Render was triggered by key "${key}" (${triggerType}).`,
  renderAlsoTriggered: (key, triggerType) =>
    `Render was also triggered by key "${key}" (${triggerType}).`,
  renderPreceding: (key) => `Render trigger observed: ${key}.`,
  renderSummary: (componentName) =>
    `${componentName} updated after an observed render trigger.`,
  renderUnreadableFact:
    'A render trigger was observed, but no readable key/type was available.',
  renderUnreadablePreceding: 'A render trigger was observed without a readable key.',
  renderUnreadableSummary: (componentName) =>
    `${componentName} updated after an observed render trigger (details unavailable).`,
  renderUnreadableUnavailable:
    'Render trigger payload did not include a readable key/type.',
  renderReason:
    'Vue reported a render trigger for this component before the update in sequence order.',
  parentBeforeUpdate: (parentName, componentName) =>
    `${parentName} entered beforeUpdate earlier in sequence than ${componentName} updated`,
  parentUpdatedAfterChild: (parentName, componentName) =>
    `${parentName} updated later in the same sequence burst after ${componentName} (child-first lifecycle order)`,
  parentRelationship: (parentComponentId) =>
    `Relationship rule matched: parentComponentId=${parentComponentId}.`,
  timingHint: (ms) =>
    `Assistive timing hint: timestamps were within ${ms}ms (not used as proof).`,
  parentInference:
    'A prop change may be involved, but this session does not provide enough information to confirm it.',
  parentReason:
    'Parent lifecycle activity often accompanies child re-renders, but causation is not proven here.',
  parentSummary: (componentName, parentName) =>
    `${componentName} updated in correlation with ${parentName}. Correlation only — cause not confirmed.`,
  noDirectProp: 'Direct prop previous/next values were not observed for this update.',
  piniaFact: (mutationType, storeId) =>
    `Observed Pinia ${mutationType} on store "${storeId}".`,
  piniaCorrelation: (componentName, gap) =>
    `${componentName} updated later in sequence after that Pinia mutation (gap ≤ ${gap}).`,
  piniaInference:
    'This component may read that store, but the dependency is not verified without a same-component render trigger.',
  piniaPreceding: (storeId, mutationType) =>
    `Pinia store "${storeId}" mutated (${mutationType}) earlier in sequence.`,
  piniaReason:
    'A store mutation can schedule updates for subscribers; membership of this component is not proven here.',
  piniaSummary: (componentName, storeId) =>
    `${componentName} updated after a Pinia mutation on "${storeId}". Correlation only — cause not confirmed.`,
  piniaUnavailable:
    'Exact store-field dependency for this component was unavailable (no matching renderTriggered).',
  noPropInWindow: 'No same-component prop change in the sequence window.',
  noRenderInWindow: 'No same-component render trigger in the sequence window.',
  noParentCorrelation:
    'No parent lifecycle correlation via parentComponentId + sequence rules.',
  noPiniaInWindow: 'No Pinia mutation in the sequence window.',
  renderOmittedUnreadable:
    'A render trigger was also captured, but its key/type was not readable so it was omitted from facts.',
  noRenderCaptured:
    'No onRenderTriggered / renderTriggered detail was captured for this update.',
  ui: {
    title: 'VuePilot Spike',
    subtitle: 'Session timeline + contextual explanation',
    language: 'Language',
    whyUpdate: 'Why did this update?',
    evidence: 'Evidence',
    whatHappened: 'What happened',
    precedingChange: 'Preceding change',
    possibleReason: 'Possible reason',
    facts: 'Verified facts',
    correlations: 'Correlations',
    inferences: 'Inferences',
    unavailable: 'Unavailable',
    empty: 'No explainable component update yet. Use the scenario buttons.',
    recentEvents: (count) => `Recent events (${count})`,
  },
}

const fa: ExplainMessages = {
  updateCycle: (componentName) => `${componentName} یک چرخهٔ به‌روزرسانی کامپوننت را کامل کرد.`,
  noRelatedChange:
    'با قواعد sequence و رابطه، تغییر قبلیِ مرتبطِ کافی پیدا نشد.',
  unknownReason: 'با اطلاعات runtime موجود، دلیل قابل تعیین نیست.',
  unknownSummary: (componentName) =>
    `${componentName} به‌روز شد، اما این session اطلاعات کافی برای توضیح دلیل ندارد.`,
  whatHappened: (componentName) => `${componentName} دوباره رندر شد (component:updated).`,
  oneOrMoreProps: 'یک یا چند prop',
  propFact: (componentName, changeText) =>
    `تغییر prop روی ${componentName} مشاهده شد: ${changeText}.`,
  propPreceding: (changeText) => `تغییر prop مستقیماً مشاهده شد: ${changeText}.`,
  propReason: 'تغییر prop می‌تواند خروجی رندر وابستهٔ این کامپوننت را بی‌اعتبار کند.',
  propSummary: (componentName, changeText) =>
    `${componentName} پس از مشاهدهٔ تغییر prop به‌روز شد (${changeText}).`,
  renderTriggered: (key, triggerType) =>
    `رندر با کلید "${key}" تحریک شد (${triggerType}).`,
  renderAlsoTriggered: (key, triggerType) =>
    `رندر همچنین با کلید "${key}" تحریک شد (${triggerType}).`,
  renderPreceding: (key) => `تحریک رندر مشاهده شد: ${key}.`,
  renderSummary: (componentName) =>
    `${componentName} پس از مشاهدهٔ تحریک رندر به‌روز شد.`,
  renderUnreadableFact: 'تحریک رندر مشاهده شد، اما کلید/نوع خوانا در دسترس نبود.',
  renderUnreadablePreceding: 'تحریک رندر بدون کلید خوانا مشاهده شد.',
  renderUnreadableSummary: (componentName) =>
    `${componentName} پس از تحریک رندر به‌روز شد (جزئیات در دسترس نیست).`,
  renderUnreadableUnavailable: 'payload تحریک رندر کلید/نوع خوانا نداشت.',
  renderReason:
    'Vue قبل از به‌روزرسانی در ترتیب sequence، یک تحریک رندر برای این کامپوننت گزارش کرد.',
  parentBeforeUpdate: (parentName, componentName) =>
    `${parentName} زودتر از به‌روزرسانی ${componentName} وارد beforeUpdate شد`,
  parentUpdatedAfterChild: (parentName, componentName) =>
    `${parentName} بعد از ${componentName} در همان burstِ sequence به‌روز شد (ترتیب child-first)`,
  parentRelationship: (parentComponentId) =>
    `قاعدهٔ رابطه برقرار شد: parentComponentId=${parentComponentId}.`,
  timingHint: (ms) =>
    `راهنمای کمکی زمان: اختلاف timestamp کمتر از ${ms}ms بود (به‌عنوان اثبات استفاده نمی‌شود).`,
  parentInference:
    'ممکن است تغییر prop دخیل باشد، اما این session برای تأیید آن کافی نیست.',
  parentReason:
    'فعالیت lifecycle والد اغلب با رندر مجدد فرزند همراه است، اما علیت اینجا اثبات نشده است.',
  parentSummary: (componentName, parentName) =>
    `${componentName} در همبستگی با ${parentName} به‌روز شد. فقط همبستگی — علت تأیید نشده.`,
  noDirectProp: 'مقادیر قبلی/بعدی prop برای این به‌روزرسانی مستقیماً مشاهده نشد.',
  piniaFact: (mutationType, storeId) =>
    `mutation از نوع ${mutationType} روی store پینیا "${storeId}" مشاهده شد.`,
  piniaCorrelation: (componentName, gap) =>
    `${componentName} بعد از آن mutation پینیا در sequence به‌روز شد (فاصله ≤ ${gap}).`,
  piniaInference:
    'ممکن است این کامپوننت آن store را بخواند، اما بدون render trigger هم‌کامپوننتی وابستگی تأیید نمی‌شود.',
  piniaPreceding: (storeId, mutationType) =>
    `store پینیا "${storeId}" زودتر در sequence تغییر کرد (${mutationType}).`,
  piniaReason:
    'تغییر store می‌تواند برای مشترکین به‌روزرسانی زمان‌بندی کند؛ عضویت این کامپوننت اینجا اثبات نشده است.',
  piniaSummary: (componentName, storeId) =>
    `${componentName} پس از mutation پینیا روی "${storeId}" به‌روز شد. فقط همبستگی — علت تأیید نشده.`,
  piniaUnavailable:
    'وابستگی دقیق فیلد store برای این کامپوننت در دسترس نبود (بدون renderTriggered منطبق).',
  noPropInWindow: 'در پنجرهٔ sequence، تغییر prop هم‌کامپوننتی وجود نداشت.',
  noRenderInWindow: 'در پنجرهٔ sequence، تحریک رندر هم‌کامپوننتی وجود نداشت.',
  noParentCorrelation:
    'همبستگی lifecycle والد از طریق parentComponentId + sequence پیدا نشد.',
  noPiniaInWindow: 'در پنجرهٔ sequence، mutation پینیا وجود نداشت.',
  renderOmittedUnreadable:
    'تحریک رندر هم ثبت شد، اما کلید/نوعش خوانا نبود و از facts حذف شد.',
  noRenderCaptured:
    'جزئیات onRenderTriggered / renderTriggered برای این به‌روزرسانی ثبت نشد.',
  ui: {
    title: 'VuePilot Spike',
    subtitle: 'تایم‌لاین نشست + توضیح زمینه‌ای',
    language: 'زبان',
    whyUpdate: 'چرا این به‌روزرسانی رخ داد؟',
    evidence: 'شواهد',
    whatHappened: 'چه اتفاقی افتاد',
    precedingChange: 'تغییر قبلی',
    possibleReason: 'دلیل احتمالی',
    facts: 'حقایق تأییدشده',
    correlations: 'همبستگی‌ها',
    inferences: 'استنباط‌ها',
    unavailable: 'در دسترس نیست',
    empty: 'هنوز به‌روزرسانی قابل توضیحی نیست. از دکمه‌های سناریو استفاده کنید.',
    recentEvents: (count) => `رویدادهای اخیر (${count})`,
  },
}

const zh: ExplainMessages = {
  updateCycle: (componentName) => `${componentName} 完成了一次组件更新周期。`,
  noRelatedChange: '根据序列与关系规则，未找到足够相关的前置变更。',
  unknownReason: '根据当前可用的运行时信息，无法确定原因。',
  unknownSummary: (componentName) =>
    `${componentName} 已更新，但本次会话没有足够信息解释原因。`,
  whatHappened: (componentName) => `${componentName} 重新渲染了（component:updated）。`,
  oneOrMoreProps: '一个或多个 props',
  propFact: (componentName, changeText) =>
    `在 ${componentName} 上观察到 prop 变化：${changeText}。`,
  propPreceding: (changeText) => `直接观察到 prop 变化：${changeText}。`,
  propReason: 'prop 变化会使依赖该值的渲染输出失效。',
  propSummary: (componentName, changeText) =>
    `${componentName} 在观察到 prop 变化后更新（${changeText}）。`,
  renderTriggered: (key, triggerType) =>
    `渲染由 key "${key}" 触发（${triggerType}）。`,
  renderAlsoTriggered: (key, triggerType) =>
    `渲染也由 key "${key}" 触发（${triggerType}）。`,
  renderPreceding: (key) => `观察到渲染触发：${key}。`,
  renderSummary: (componentName) => `${componentName} 在观察到渲染触发后更新。`,
  renderUnreadableFact: '观察到渲染触发，但没有可读的 key/type。',
  renderUnreadablePreceding: '观察到渲染触发，但没有可读 key。',
  renderUnreadableSummary: (componentName) =>
    `${componentName} 在观察到渲染触发后更新（细节不可用）。`,
  renderUnreadableUnavailable: '渲染触发载荷不包含可读的 key/type。',
  renderReason: 'Vue 在序列顺序中于更新前报告了该组件的渲染触发。',
  parentBeforeUpdate: (parentName, componentName) =>
    `${parentName} 在 ${componentName} 更新之前进入了 beforeUpdate`,
  parentUpdatedAfterChild: (parentName, componentName) =>
    `${parentName} 在同一序列突发中于 ${componentName} 之后更新（子组件优先顺序）`,
  parentRelationship: (parentComponentId) =>
    `关系规则匹配：parentComponentId=${parentComponentId}。`,
  timingHint: (ms) => `辅助时间提示：时间戳相差在 ${ms}ms 内（不作为证明）。`,
  parentInference: '可能涉及 prop 变化，但本次会话不足以确认。',
  parentReason: '父组件生命周期活动常伴随子组件重渲染，但此处未证明因果关系。',
  parentSummary: (componentName, parentName) =>
    `${componentName} 与 ${parentName} 存在相关性更新。仅为相关——原因未确认。`,
  noDirectProp: '本次更新未直接观察到 prop 的前后值。',
  piniaFact: (mutationType, storeId) =>
    `观察到 Pinia store "${storeId}" 发生 ${mutationType}。`,
  piniaCorrelation: (componentName, gap) =>
    `${componentName} 在该 Pinia 变更之后于序列中更新（间隔 ≤ ${gap}）。`,
  piniaInference:
    '该组件可能读取该 store，但若无同组件 render trigger，则依赖关系未验证。',
  piniaPreceding: (storeId, mutationType) =>
    `Pinia store "${storeId}" 更早在序列中发生变更（${mutationType}）。`,
  piniaReason: 'store 变更可为订阅者安排更新；该组件是否属于订阅者此处未证明。',
  piniaSummary: (componentName, storeId) =>
    `${componentName} 在 Pinia "${storeId}" 变更后更新。仅为相关——原因未确认。`,
  piniaUnavailable: '无法获得该组件精确的 store 字段依赖（无匹配的 renderTriggered）。',
  noPropInWindow: '序列窗口内没有同组件 prop 变化。',
  noRenderInWindow: '序列窗口内没有同组件渲染触发。',
  noParentCorrelation: '未通过 parentComponentId + 序列规则找到父生命周期相关。',
  noPiniaInWindow: '序列窗口内没有 Pinia 变更。',
  renderOmittedUnreadable: '也捕获到渲染触发，但其 key/type 不可读，因此未写入事实。',
  noRenderCaptured: '本次更新未捕获 onRenderTriggered / renderTriggered 细节。',
  ui: {
    title: 'VuePilot Spike',
    subtitle: '会话时间线 + 上下文解释',
    language: '语言',
    whyUpdate: '为什么会更新？',
    evidence: '证据',
    whatHappened: '发生了什么',
    precedingChange: '前置变化',
    possibleReason: '可能原因',
    facts: '已验证事实',
    correlations: '相关性',
    inferences: '推断',
    unavailable: '不可用',
    empty: '尚无可解释的组件更新。请使用场景按钮。',
    recentEvents: (count) => `最近事件（${count}）`,
  },
}

const catalogs: Record<Locale, ExplainMessages> = { en, fa, zh }

export function getExplainMessages(locale: Locale): ExplainMessages {
  return catalogs[locale] ?? catalogs.en
}
