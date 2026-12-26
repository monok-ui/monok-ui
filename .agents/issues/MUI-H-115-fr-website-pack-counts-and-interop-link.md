# MUI-H-115: `website/` Pack Counts Sync & Interop Gallery Link

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Synced `#pack-compare-strip` readouts in `website/index.html` and `website/app.js` EN/ZH/AR strings to **Sculpted Solid 44 / Editorial 44 / Liquid Glass 43**, linked `../examples/interop/scrollspy-actionbar-demo.html` in `#live-galleries`, preserved zero `backdrop-filter`, zero `innerHTML`/`outerHTML`, and logical CSS, and extended `website/smoke-check.mjs` to assert the new demo link, policy gates, pack counts (`>= 44 / == 44 / == 43`), `62 / 39 / 98` counts, Wave 44 build/SFC artifacts, and zero-DOM invariants across all 39 `packages/mp/src/*.ts` modules.
