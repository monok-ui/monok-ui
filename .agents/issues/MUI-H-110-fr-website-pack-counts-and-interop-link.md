# MUI-H-110: `website/` Pack Counts Sync & Interop Gallery Link

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Synced `#pack-compare-strip` readouts in `website/index.html` and `website/app.js` EN/ZH/AR strings to **Sculpted Solid 43 / Editorial 42 / Liquid Glass 41**, linked `../examples/interop/copy-steps-demo.html` in `#live-galleries`, preserved zero `backdrop-filter`, zero `innerHTML`/`outerHTML`, and logical CSS, and extended `website/smoke-check.mjs` to assert the new demo link, policy gates, pack counts (`>= 43 / == 42 / == 41`), `60 / 37 / 94` counts, Wave 43 build/SFC artifacts, and zero-DOM invariants across all 37 `packages/mp/src/*.ts` modules.
