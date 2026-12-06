# VuePilot — Usability Test Protocol (Phase 5)

**Date:** 2026-03-06  
**Status:** Protocol ready — **Results: pending** (no participant session executed in this phase)  
**Primary persona:** beginner-to-intermediate Vue developer  
**Related spike app:** `cd spike && npm run dev` → `http://localhost:5173/`

Do not mark Results as passed/failed unless a real participant session was run.

---

## Goal

Validate whether VuePilot’s contextual explanation helps the participant answer:

> **Find out why this Child component updated.**

Compare against using native Vue DevTools alone.

---

## Prerequisites

1. Spike playground running (`npm run dev` in `spike/`)
2. Fresh browser tab at `http://localhost:5173/`
3. For the DevTools arm: Chrome/Edge with official Vue DevTools installed (see also [`DEVTOOLS_VERIFICATION.md`](DEVTOOLS_VERIFICATION.md))
4. Participant fits beginner-to-intermediate Vue profile (can build apps; reactivity/update cause may be unclear)

---

## Setup script (facilitator)

1. Reload the playground so the session timeline starts clean.
2. Tell the participant the Child panel shows `count` and store label.
3. Do **not** explain evidence levels in advance.
4. Run Arm A and Arm B in counterbalanced order when possible (half DevTools-first, half VuePilot-first).

### Shared stimulus

Facilitator (or participant, if instructed) clicks **Change Prop** once.

Expected ground truth:

- `ChildPanel` re-rendered because its `count` prop changed `0 → 1`.
- `ParentPanel` may also update; that is not the target answer.

---

## Arm A — Native Vue DevTools

Instructions to participant:

1. Open Vue DevTools.
2. Use whatever panels you normally would (Components / Timeline / etc.).
3. Determine why `ChildPanel` updated after the click.
4. Say your answer out loud when ready.

Facilitator records:

| Field | Value |
|---|---|
| Start time | |
| End time | |
| Elapsed seconds | |
| Stated answer | |
| Correct? (Child prop `count` changed) | yes / no / partial |
| Used Timeline? | yes / no |
| Confusion notes | |

---

## Arm B — VuePilot contextual explanation

Instructions to participant:

1. Use the **VuePilot Spike** panel (and/or VuePilot DevTools inspector if available).
2. Read the “Why did this update?” explanation and timeline.
3. Determine why `ChildPanel` updated after the click.
4. Say your answer out loud when ready.

Facilitator records:

| Field | Value |
|---|---|
| Start time | |
| End time | |
| Elapsed seconds | |
| Stated answer | |
| Correct? (Child prop `count` changed) | yes / no / partial |
| Understood “facts” vs “correlations/inferences”? | yes / no / unclear |
| Misleading UI elements noted | |
| Confusion notes | |

### Success checks specific to VuePilot

After the preference fix (2026-03-06), the default explanation for **Change Prop** should target **ChildPanel** prop change, not ParentPanel render trigger `value`.

If the panel still highlights ParentPanel render trigger as the primary answer, mark that as a **product defect** in notes.

---

## Post-task questions (optional, 2 minutes)

1. Which arm made the cause clearer? Why?
2. Did any label feel like a guaranteed cause when it was only a correlation?
3. What would you change in the explanation panel?

---

## Results

**Status: pending**

No participant session was executed during Phase 5 documentation.  
Fields below remain empty until a real session is run.

| Participant ID | Order | DevTools correct? | DevTools time (s) | VuePilot correct? | VuePilot time (s) | Facts vs correlation understood? | Notes |
|---|---|---|---|---|---|---|---|
| — | — | pending | pending | pending | pending | pending | No session yet |

### Aggregate (fill after ≥1 session)

- Correct identification rate (DevTools): pending
- Correct identification rate (VuePilot): pending
- Median time to explanation (DevTools): pending
- Median time to explanation (VuePilot): pending
- Misleading UI reports: pending

---

## Facilitator checklist before marking Results complete

- [ ] At least one real beginner-to-intermediate participant
- [ ] Both arms attempted (or blocked reason recorded, e.g. no Vue DevTools)
- [ ] Times recorded
- [ ] Correctness judged against Child prop change ground truth
- [ ] No fabricated quotes or timings
