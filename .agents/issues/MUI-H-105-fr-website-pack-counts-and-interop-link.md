# MUI-H-105: `website/` Pack Counts Sync & Interop Gallery Link

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Synced `#pack-compare-strip` readouts in `website/index.html` and `website/app.js` EN/ZH/AR strings to **Sculpted Solid 41 / Editorial 40 / Liquid Glass 39**, linked `../examples/interop/segment-jsontree-demo.html` in `#live-galleries`, preserved zero `backdrop-filter`, zero `innerHTML`/`outerHTML`, and logical CSS, and extended `website/smoke-check.mjs` to assert the new demo link, policy gates, pack counts (`>= 41 / == 40 / == 39`), `58 / 35 / 90` counts, Wave 42 build/SFC artifacts, and zero-DOM invariants across all 35 `packages/mp/src/*.ts` modules.
