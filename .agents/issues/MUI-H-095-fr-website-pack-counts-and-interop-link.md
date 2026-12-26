# MUI-H-095: `website/` Pack Counts Sync & Interop Gallery Link

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Synced `#pack-compare-strip` readouts in `website/index.html` and `website/app.js` EN/ZH/AR strings to **Sculpted Solid 37 / Editorial 36 / Liquid Glass 35**, linked `../examples/interop/disclosure-inlineconfirm-demo.html` in `#live-galleries`, preserved zero `backdrop-filter`, zero `innerHTML`/`outerHTML`, and logical CSS, and extended `website/smoke-check.mjs` to assert the new demo link, policy gates, pack counts (`37 / 36 / 35`), `54 / 31 / 82` counts, Wave 40 build/SFC artifacts, and zero-DOM invariants across all 31 `packages/mp/src/*.ts` modules.
