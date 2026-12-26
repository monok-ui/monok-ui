# MUI-H-100: `website/` Pack Counts Sync & Interop Gallery Link

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Synced `#pack-compare-strip` readouts in `website/index.html` and `website/app.js` EN/ZH/AR strings to **Sculpted Solid 39 / Editorial 38 / Liquid Glass 37**, linked `../examples/interop/marquee-colorarea-demo.html` in `#live-galleries`, preserved zero `backdrop-filter`, zero `innerHTML`/`outerHTML`, and logical CSS, and extended `website/smoke-check.mjs` to assert the new demo link, policy gates, pack counts (`>= 39 / 38 / 37`), `56 / 33 / 86` counts, Wave 41 build/SFC artifacts, and zero-DOM invariants across all 33 `packages/mp/src/*.ts` modules.
