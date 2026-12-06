# VuePilot Technical Spike

**Date:** 2026-03-06  
**Status:** Complete — hardening closed  
**Recommendation:** **Conditional Go** (narrow MVP only)  
**Spike location:** [`spike/`](spike/)  
**Hardening:** [`SPIKE_HARDENING.md`](SPIKE_HARDENING.md)  
**DevTools checklist:** [`DEVTOOLS_VERIFICATION.md`](DEVTOOLS_VERIFICATION.md)  
**Usability protocol:** [`USABILITY_TEST.md`](USABILITY_TEST.md)

---

## 1. Repository inspection

| Item | Finding |
|---|---|
| Prior code | Empty product repo (`PRODUCT_SPEC.md`, `README.md`, `LICENSE`, `.gitignore` only) |
| Package manager | Spec prefers pnpm; local environment blocked `corepack`/pnpm (`EPERM`). Spike uses **npm** |
| TypeScript / build | Vite 6 + Vue 3.5 + Vitest + vue-tsc inside `spike/` |
| Existing conventions | None beyond MIT license |

No existing implementation was overwritten.

---

## 2. Official API research

### Vue 3 public APIs used

| Capability | API | Result |
|---|---|---|
| App integration | `app.use(plugin)` | Works |
| Lifecycle | global `app.mixin` + mount/update hooks | Reliable |
| Component identity | `$options.name` / `__name` + `WeakMap` IDs (no `$.uid`) | Reliable for named SFCs |
| Parent link | Mount-stack over mixin `this` (not `$parent` WeakMap keying) | Reliable in tested mount trees; `$parent` reference ≠ mixin `this` |
| Props snapshot | `instance.$props` shallow diff | Reliable for reference/value changes; not same-ref mutation |
| Render triggers | Options API `renderTriggered` via mixin | Available; key/type sometimes unreadable |
| Errors | `app.config.errorHandler` | Reliable for render errors |
| Pinia | `pinia.use` + `store.$subscribe` | Reliable |

### Critical prop-tracking finding

Vue applies **new prop values before `beforeUpdate`**.

**Working Level A approach:**

1. Snapshot props after `mounted` and after each `updated`.
2. On next `beforeUpdate`, diff against current `$props`.
3. Emit `component:prop-changed` when shallow diff is non-empty.

No deep clone by default.

### Vue DevTools Plugin API

`@vue/devtools-api` `setupDevToolsPlugin` registers custom inspector + timeline layer (code-level **pass**).

Official Vue DevTools UI verification remains **blocked** in automation — see [`DEVTOOLS_VERIFICATION.md`](DEVTOOLS_VERIFICATION.md).

---

## 3. Proof of Concept

Minimal single-package spike under [`spike/`](spike/):

- Runtime collector + explanation engine
- Playground: Parent/Child + Pinia + errors
- In-app `SpikePanel`
- Optional DevTools bridge

Killer workflow covered: mount → prop change → Pinia → child update → error → contextual explanation.

---

## 4. Test evidence (final)

```bash
cd spike
npm test
npm run typecheck
```

**Result: 27 / 27 passed**, typecheck clean.

Suites:

- `killer-workflow.spec.ts`
- `public-api-identity.spec.ts`
- `prop-snapshot-matrix.spec.ts`
- `correlation-engine.spec.ts`
- `devtools-registration.spec.ts`
- `latest-explanation-preference.spec.ts`

### Go / No-Go criteria

| Criterion | Evidence |
|---|---|
| Identify affected component | Yes |
| Collect reliable runtime events | Yes |
| Connect events without inventing causality | Yes — facts / correlations / inferences |
| Contextual explanation > raw timeline | Yes — tests + in-app validation |
| Fallback without direct props | Yes — Level B |
| Installation practical | Yes for spike (`app.use`); zero-config still open |

---

## 5. What can / cannot be observed

### Can

- Lifecycle events
- WeakMap component ids + mount-stack parent ids
- Shallow prop previous/next (scalars, replaced object/array refs, undefined, declared key absence→undefined)
- Pinia mutations
- Runtime errors via `errorHandler`
- Bounded in-memory trace

### Cannot / must not claim

- Same-reference deep mutations as prop-changed
- Proven causality for every update
- Store-field → component dependency without readable render trigger
- Parent `updated` before child `updated` (Vue is child-first)
- Official DevTools UI completeness without human checklist
- Frozen historical object contents without deep clone

---

## 6. Hardening summary

| Phase | Outcome |
|---|---|
| 0 Baseline | Locked |
| 1 Public API | Removed `$.uid`; WeakMap + mount-stack |
| 2 Prop matrix | Observable vs not documented + tested |
| 3 Correlation | Sequence/lifecycle first; time assistive only |
| 4 DevTools | Registration pass; official UI blocked |
| 5 Usability | Protocol ready; Results pending |
| 6 Decision | **Conditional Go** |

Post-hardening UX fixes:

- Prefer Child prop-change explanations over later Parent renderTriggered
- Omit unreadable render-trigger keys from facts

---

## 7. Final recommendation

### Conditional Go

Approve a **narrow MVP** only for:

> Why did this component update?

### Conditions

1. Explanation / Learn remains the product center — not a DevTools clone.
2. Keep exact vs inferred boundaries hard.
3. DevTools plugin is secondary until [`DEVTOOLS_VERIFICATION.md`](DEVTOOLS_VERIFICATION.md) human checklist passes.
4. Defer AI / MCP / Replay / marketplace.
5. Do not start with five packages; extract only after boundaries stabilize.
6. Run [`USABILITY_TEST.md`](USABILITY_TEST.md) with a real participant when available.
7. Prefer pursuing zero-config install; do not freeze on mandatory `app.use`.

### Not No-Go

Technical killer workflow is evidenced and visually useful.

### Not unconditional Go

Official DevTools UI and real usability results are still open.

---

## 8. Architecture recommendation if MVP is approved later

```text
packages/
  core/            # event model, trace store, explain rules
  vue-adapter/     # mixin/lifecycle/props/error (+ optional pinia helper)
apps/
  playground/      # evolve current spike app
```

Or keep a single package initially if extraction adds no value yet.

Reactivity strategy:

1. Lifecycle + shallow props diff (Level A)  
2. Pinia `$subscribe` (mutation fact; component link often Level B)  
3. Readable `renderTriggered` enrichment  
4. Parent lifecycle Level B  
5. Level C honest unknown  

---

## 9. How to run

```bash
cd spike
npm install
npm test
npm run dev
```

Then: Change Prop → Mutate Pinia → Trigger Error → read SpikePanel explanation.

---

## 10. Conclusion

VuePilot’s product bet is technically feasible with public Vue APIs.

After hardening, the decisive capability — **session-contextual explanation with honest evidence levels** — works for the fixed Child update scenario and is more useful than a raw event list.

**Conditional Go** to a narrow MVP is warranted.  
It is **not** approval to rebuild Vue DevTools or expand the ecosystem prematurely.
