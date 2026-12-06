# VuePilot — DevTools Verification (Phase 4)

**Date:** 2026-03-06  
**Status:** Partial — official Vue DevTools UI checklist mostly **blocked**  
**Spike app:** `http://localhost:5173/` (`npm run dev` in `spike/`)  
**Bridge code:** [`spike/src/vuepilot/devtools.ts`](spike/src/vuepilot/devtools.ts)

---

## Environment actually used

| Item | Result |
|---|---|
| Spike Vite server | Running (`http://localhost:5173/`) |
| Automation browser | Cursor embedded browser (Electron/Chromium), **not** a user Chrome profile with extensions |
| Official Vue DevTools browser extension | **Not verified present** in this automation path |
| Page runtime | Vue DevTools Kit globals exist (likely Vite/Cursor tooling stubs), but inspector/timeline registries were empty |

Observed page globals (Cursor browser CDP):

- Present: `__VUE_DEVTOOLS_KIT_INSPECTOR__`, `__VUE_DEVTOOLS_KIT_TIMELINE_LAYERS`, `__VUE_DEVTOOLS_HOOK`, …
- `__VUE_DEVTOOLS_KIT_INSPECTOR__`: `[]`
- `__VUE_DEVTOOLS_KIT_TIMELINE_LAYERS`: `[]`
- `__VUE_DEVTOOLS_KIT_APP_RECORDS__`: `[]`
- Legacy `__VUE_DEVTOOLS_GLOBAL_HOOK__`: missing

Therefore this phase **does not** claim a full official Vue DevTools UI pass.

---

## Checklist

| # | Item | Result | Evidence |
|---|---|---|---|
| 1 | Plugin registration (`setupDevToolsPlugin`) | **pass** (code-level) | `spike/tests/devtools-registration.spec.ts` — `devtools.available === true` |
| 2 | Custom Inspector visible in official Vue DevTools UI | **blocked** | No official DevTools client UI available in Cursor browser; kit inspector list empty |
| 3 | Timeline layer visible in official Vue DevTools UI | **blocked** | Same as above; kit timeline list empty |
| 4 | Event visibility in official Timeline | **blocked** | Requires official client + layer visibility |
| 5 | Component / inspector node navigation in official UI | **blocked** | Requires official client |
| 6 | Disconnect / reconnect behavior | **blocked** | Not executable without a connectable official client |
| 7 | In-app SpikePanel timeline + explanation (non-DevTools surface) | **pass** (manual-in-automation) | Opened `localhost:5173`, clicked **Change Prop**, saw events + “Why did this update?” panel |

### Status vocabulary

- **pass** — executed and observed success
- **fail** — executed and observed failure
- **blocked** — could not be executed honestly in this environment

No blocked item above is reported as pass.

---

## What was executed

### A. Automated registration test

```bash
cd spike
npm test
npm run typecheck
```

Result at Phase 4 close:

| Metric | Value |
|---|---|
| Tests | **26 / 26 passed** |
| Includes | `devtools-registration.spec.ts` (1) |
| Typecheck | clean |

### B. Cursor browser smoke (in-app only)

1. Navigated to `http://localhost:5173/`
2. Confirmed playground + SpikePanel rendered
3. Clicked **Change Prop**
4. Observed ChildPanel `count=1` and SpikePanel event list / explanation section

This validates the **in-app** debugging surface, not the official Vue DevTools pane.

### C. Official extension probe

Attempted to locate Chrome extension id `nhdogjmejiglipccpnnnanhbledajbpd` under the local Chrome profile path during Phase 4 documentation; treat official UI items as **blocked** unless a human reruns the checklist in Chrome/Edge with Vue DevTools installed.

---

## Manual checklist for a human (Chrome / Edge + Vue DevTools)

Use this when an official client is available. Do not mark pass without doing it.

1. `cd spike && npm run dev`
2. Open `http://localhost:5173/` in Chrome/Edge with Vue DevTools installed
3. Open DevTools → Vue panel
4. Confirm plugin **VuePilot Spike** appears
5. Open custom inspector **VuePilot Spike** → Overview / Latest Explanation
6. Open Timeline → layer **VuePilot**
7. Click Change Prop / Mutate Pinia and confirm events appear
8. Navigate inspector nodes and confirm state updates
9. Reload / close-reopen DevTools and note disconnect/reconnect behavior

Record results back into this file’s checklist table.

---

## Limitations

1. `@vue/devtools-api` registration succeeding ≠ official UI rendering.
2. Cursor/Electron browsing context is insufficient for extension-based Vue DevTools verification.
3. Empty kit inspector/timeline arrays in this environment mean plugin UI surfaces were not observably populated here.
4. In-app SpikePanel remains the only **visually verified** explanation UI in Phase 4.

---

## Phase 4 conclusion

Phase 4 deliverable is complete with honest status:

- Registration path: **pass**
- Official DevTools UI items: **blocked**
- In-app visual surface: **pass**

This keeps Conditional Go appropriate until a human completes the official-client checklist above.
