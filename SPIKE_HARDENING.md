# VuePilot — Spike Hardening Plan

**Status:** Phase 6 complete — hardening closed  
**Final recommendation:** **Conditional Go** (narrow MVP only)  
**Related:** [`TECHNICAL_SPIKE.md`](TECHNICAL_SPIKE.md)  
**Rule:** Implement **one phase at a time**, only after explicit approval.  
**Out of scope for all phases:** full MVP, five-package split, AI, MCP, Replay, Marketplace.

---

## Phase 0 — Baseline lock

**Status:** Done  
**Date:** 2026-03-06

### Baseline automated tests

Command:

```bash
cd spike
npm test
```

Result at lock time:

| Metric | Value |
|---|---|
| Test files | 1 passed |
| Tests | **6 / 6 passed** |
| Suite | `tests/killer-workflow.spec.ts` |
| Runner | Vitest 3.2.7 |

No product behavior was changed in Phase 0.

### Open follow-ups after Phase 6 (do not block narrow technical Go)

| Item | Doc | Notes |
|---|---|---|
| Official Vue DevTools UI checklist | [`DEVTOOLS_VERIFICATION.md`](DEVTOOLS_VERIFICATION.md) | Still **blocked** in automation; human Chrome/Edge re-run recommended |
| Usability Results | [`USABILITY_TEST.md`](USABILITY_TEST.md) | Protocol ready; participant Results **pending** |
| Zero-config install | product backlog | Still preferred over mandatory `app.use` |
| Deep renderTriggered key readability | spike collector | Sometimes unreadable; omitted from facts honestly |

---

## Phase roadmap (gated)

```text
Phase 0 Baseline     ✅ done
    ↓
Phase 1 Public API   ✅ done
    ↓
Phase 2 Prop matrix  ✅ done
    ↓
Phase 3 Correlation  ✅ done
    ↓
Phase 4 DevTools     ✅ done (partial / blocked official UI)
    ↓
Phase 5 Usability    ✅ done (protocol only; results pending)
    ↓
Phase 6 Go / No-Go   ✅ done → Conditional Go
```

### Phase 1 — Public API compliance

**Status:** Done  
**Date:** 2026-03-06

#### Changes

- Removed all `instance.$.uid` usage
- Added [`spike/src/vuepilot/identity.ts`](spike/src/vuepilot/identity.ts):
  - `WeakMap` component IDs
  - `WeakMap` previous-prop snapshots / skip flags (no `__vp*` fields on instances)
  - mount-stack parent linkage (`beforeCreate` push / `mounted` pop)
- Updated [`spike/src/vuepilot/plugin.ts`](spike/src/vuepilot/plugin.ts)
- Added [`spike/tests/public-api-identity.spec.ts`](spike/tests/public-api-identity.spec.ts)

#### Why mount-stack instead of `$parent` for IDs

Observed in Vue Test Utils / Vue 3 public instances:

`child.$parent !== parentMixinThis`

Keying WeakMap with `$parent` created a **duplicate** logical parent id (`ParentPanel#2` vs `ParentPanel#3`), which broke Level B correlation. Parent IDs are therefore captured from the mount stack using the same mixin `this` references.

`$parent` remains available as a public API but is **not** used as a WeakMap identity key in this spike.

#### API audit (Phase 1)

| API | Classification | Use |
|---|---|---|
| `app.use` / `app.mixin` / `app.config.errorHandler` | Public | Integration |
| Lifecycle hooks (`beforeCreate`, `mounted`, `beforeUpdate`, `updated`, `unmounted`) | Public | Capture |
| `renderTriggered` (Options) | Public | Optional enrichment |
| `instance.$options.name` | Public | Display name |
| `instance.$options.__name` | SFC compiler-inferred | Fallback name when `name` omitted |
| `instance.$props` | Public | Prop snapshots |
| `instance.$parent` | Public, but reference-unstable vs mixin `this` | Not used for ID keying |
| `instance.$` / `instance.$.uid` | **Internal — removed** | None |
| Pinia `store.$subscribe` | Public Pinia | Mutations |

#### Compatibility risks still open

- Mount-stack parent linkage assumes standard sync mount ordering; unusual async setup / Suspense / teleport trees are not validated in this phase.
- `__name` depends on SFC compiler behavior.
- Global mixin still instruments all components (performance debt for later).
- Cannot claim “zero compatibility risk”; only that **no `instance.$` internals remain in spike source**.

#### Phase 1 tests

```bash
cd spike
npm test
npm run typecheck
```

Result:

| Metric | Value |
|---|---|
| Tests | **9 / 9 passed** |
| Suites | `killer-workflow.spec.ts` (6), `public-api-identity.spec.ts` (3) |
| Typecheck | clean |

**Exit criteria:** met (tests green; no internal uid dependency).

### Phase 2 — Prop snapshot reliability

**Status:** Done  
**Date:** 2026-03-06

#### Changes

- Extracted shallow snapshot/diff helpers to [`spike/src/vuepilot/props.ts`](spike/src/vuepilot/props.ts)
- Wired plugin through those helpers (still **no deep clone**)
- Added [`spike/tests/prop-snapshot-matrix.spec.ts`](spike/tests/prop-snapshot-matrix.spec.ts)

#### Observability matrix (Level A prop-changed)

| Scenario | Observable as `component:prop-changed`? | Notes |
|---|---|---|
| Multiple props changed in one render | **Yes** | All changed keys emitted together |
| Object/array props replaced with new reference | **Yes** | Shallow `Object.is` sees new reference |
| Same-reference object/array mutation | **No** | By design without deep clone; child may still `updated` |
| Multiple assignments before render flush | **Yes (collapsed)** | One transition from last-rendered → final value |
| Nested parent → mid → grandchild | **Yes on receivers** | Each child that gets a new prop value is observed |
| Conditional child unmount | **Unmount yes; later prop-changed no** | After unmount, bumps do not emit prop-changed for that instance |
| `undefined` transitions | **Yes** | `value → undefined` and reverse |
| Declared prop keys added/removed via `v-bind` bag | **Yes as undefined/value** | Vue keeps declared prop keys; absence becomes `undefined` |

#### Explicit non-goals / limitations

- No deep cloning of prop values (historical object `from`/`to` remain live references).
- In-place mutation is **not** a Level A prop observation.
- Non-declared attrs / `$attrs`-only keys are outside this matrix.
- Level A means “shallow prop identity changed”, not “nested field mutated”.

#### Phase 2 tests

```bash
cd spike
npm test
npm run typecheck
```

Result:

| Metric | Value |
|---|---|
| Tests | **18 / 18 passed** |
| Suites | killer-workflow (6), public-api-identity (3), prop-snapshot-matrix (9) |
| Typecheck | clean |

**Exit criteria:** met (matrix documented + tests; Level A boundary clear).

### Phase 3 — Correlation engine

**Status:** Done  
**Date:** 2026-03-06

#### Changes

- Rewrote [`spike/src/vuepilot/explain.ts`](spike/src/vuepilot/explain.ts)
- Added [`spike/tests/correlation-engine.spec.ts`](spike/tests/correlation-engine.spec.ts)
- Updated Pinia expectations in killer-workflow tests

#### Correlation rules (after Phase 3)

| Priority | Signal | Evidence | Notes |
|---|---|---|---|
| 1 | Same-component `prop-changed` | Level A / exact | Sequence window |
| 2 | Same-component `reactivity:triggered` | Level A / exact | Sequence window |
| 3 | Parent lifecycle + `parentComponentId` | Level B / inferred | `before-update` before child, or parent `updated` after child (child-first) |
| 4 | Pinia mutation earlier in sequence | Level B / inferred | Mutation is a fact; component dependency is correlation unless render trigger exists |
| — | Timestamp proximity (`TEMPORAL_HINT_MS=50`) | Assistive hint only | Never sufficient alone |

`MAX_SEQUENCE_GAP = 30` bounds searches to the same activity burst. It is a search bound, not a causation proof.

#### False-positive protections verified

- Unrelated siblings close in time → **no** Level B
- Non-parent `before-update` close in time → **no** Level B
- Parent activity outside sequence gap despite close timestamps → **no** Level B
- Time hint text explicitly says “not used as proof”

#### Phase 3 tests

```bash
cd spike
npm test
npm run typecheck
```

Result:

| Metric | Value |
|---|---|
| Tests | **25 / 25 passed** |
| Suites | killer-workflow (6), public-api-identity (3), prop-snapshot-matrix (9), correlation-engine (7) |
| Typecheck | clean |

**Exit criteria:** met (Level B honest; time alone ≠ cause).

### Phase 4 — DevTools manual verification

**Status:** Done (partial)  
**Date:** 2026-03-06  
**Deliverable:** [`DEVTOOLS_VERIFICATION.md`](DEVTOOLS_VERIFICATION.md)

#### Outcomes

| Item | Result |
|---|---|
| Plugin registration (code-level) | **pass** |
| Official custom Inspector UI | **blocked** |
| Official Timeline layer UI | **blocked** |
| Official event visibility | **blocked** |
| Official inspector navigation | **blocked** |
| Disconnect/reconnect | **blocked** |
| In-app SpikePanel visual check | **pass** |

Reasons for blocked items: Cursor embedded browser cannot host the official Vue DevTools extension UI; Chrome profile probe did not find classic extension id `nhdogjmejiglipccpnnnanhbledajbpd`; kit inspector/timeline arrays were empty in-page.

#### Phase 4 tests

```bash
cd spike
npm test
npm run typecheck
```

Result:

| Metric | Value |
|---|---|
| Tests | **26 / 26 passed** |
| New suite | `devtools-registration.spec.ts` |
| Typecheck | clean |

**Exit criteria:** met (checklist filled with pass/fail/blocked; no fabricated official UI passes).

### Spike fix after Phase 4 observation

**Issue:** default “Latest Explanation” preferred later `ParentPanel` `renderTriggered` (key `value`) over `ChildPanel` prop-change.

**Fix:** `explainLatestInterestingUpdate` now scores candidates and prefers same-component prop-change Level A on child receivers.

**Tests:** `spike/tests/latest-explanation-preference.spec.ts`  
**Suite after fix:** **27 / 27 passed**

### Phase 5 — Usability protocol

**Status:** Done (protocol only)  
**Date:** 2026-03-06  
**Deliverable:** [`USABILITY_TEST.md`](USABILITY_TEST.md)

#### Outcomes

| Item | Result |
|---|---|
| Protocol written | **pass** |
| Task defined (“why did Child update?”) | **pass** |
| DevTools vs VuePilot arms defined | **pass** |
| Recording fields for time / correctness / confusion | **pass** |
| Participant session executed | **pending** (none available) |
| Fabricated results | **none** |

**Exit criteria:** met for protocol deliverable; Results remain `pending` until a real participant runs the script.

### Phase 6 — Go / No-Go summary

**Status:** Done  
**Date:** 2026-03-06

#### Final automated evidence

```bash
cd spike
npm test
npm run typecheck
```

| Metric | Value |
|---|---|
| Tests | **27 / 27 passed** |
| Typecheck | clean |
| Suites | killer-workflow, public-api-identity, prop-snapshot-matrix, correlation-engine, devtools-registration, latest-explanation-preference |

#### Rubric evaluation

| Criterion | Result | Verdict |
|---|---|---|
| Phase 1 Public API (no `$.uid`) | Done | **green** |
| Phase 2 Prop observability matrix | Done | **green** |
| Phase 3 Correlation honesty (time ≠ cause) | Done | **green** |
| Phase 4 Official DevTools UI | Registration pass; official UI **blocked** | **transparent blocked** |
| Phase 5 Usability with participant | Protocol only; Results **pending** | **not a hard blocker** |

#### Decision

# Conditional Go

**Meaning:** Approve a **narrow MVP** centered on:

> Why did this component update?

**Not approved:** full ecosystem MVP, five-package day-one split, AI, MCP, Replay, Marketplace, or claiming official Vue DevTools integration “done”.

#### Why not No-Go

- Killer workflow produces Level A child prop explanations more useful than a raw timeline.
- Public-API identity, prop matrix, and correlation false-positive protections are evidenced by tests.
- In-app explanation UX was visually validated after preference fixes.

#### Why not unconditional Go

- Official DevTools Inspector/Timeline UI remains unverified ([`DEVTOOLS_VERIFICATION.md`](DEVTOOLS_VERIFICATION.md)).
- No real beginner participant session yet ([`USABILITY_TEST.md`](USABILITY_TEST.md)).
- Install story is still explicit `app.use` (zero-config pending).
- Global mixin / performance / export sanitization not hardened for product release.

#### Allowed next step (only after separate approval)

1. Promote `spike/src/vuepilot` into a small `core` + `vue-adapter` (or keep single package initially).
2. Keep explanation panel as the product center.
3. Treat DevTools plugin as secondary distribution until human checklist passes.
4. Run at least one usability session when a participant is available.
5. Re-run official DevTools checklist in Chrome/Edge with Vue DevTools installed.

**Exit criteria:** met — recommendation documented; MVP not started in this phase.

---

## Hardening closed

All planned hardening phases are complete. Further product work requires explicit approval beyond this document.
