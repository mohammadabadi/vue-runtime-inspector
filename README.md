# VuePilot

Open-source developer experience toolkit for Vue 3, focused on **contextual runtime understanding** — especially answering:

> Why did this component update?

This repository currently contains the product specification, a completed technical spike, and closed spike hardening.  
**Final hardening recommendation: Conditional Go** (narrow MVP only). Full MVP still requires separate approval.

## Documents

- [`PRODUCT_SPEC.md`](PRODUCT_SPEC.md) — product & architecture specification
- [`TECHNICAL_SPIKE.md`](TECHNICAL_SPIKE.md) — spike evidence and **Conditional Go**
- [`SPIKE_HARDENING.md`](SPIKE_HARDENING.md) — hardening phases 0–6 (closed)
- [`DEVTOOLS_VERIFICATION.md`](DEVTOOLS_VERIFICATION.md) — Phase 4 DevTools checklist (pass/blocked)
- [`USABILITY_TEST.md`](USABILITY_TEST.md) — Phase 5 usability protocol (results pending)

## Technical spike

```bash
cd spike
npm install
npm test
npm run dev
```

The spike playground demonstrates:

1. Parent/Child mount
2. Prop change observation (Level A)
3. Pinia mutation observation
4. Child updates
5. Runtime error capture
6. Contextual explanation with facts / correlations / inferences

## License

MIT
