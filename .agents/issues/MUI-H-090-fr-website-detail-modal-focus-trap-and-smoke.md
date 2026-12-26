# MUI-H-090: `website/` Detail Modal Tab Focus Trap & Smoke Checks

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added accessible `Tab` / `Shift+Tab` focus trapping (`getFocusableElements`, `trapFocusInModal`) inside open modals (including `#detail-modal`) in `website/app.js` with clean focus restoration on dismiss, linked `../examples/interop/splitbutton-cooldown-demo.html` in `#live-galleries`, synced `#pack-compare-strip` counts to on-disk totals (**Sculpted Solid: 35**, **Editorial: 34**, **Liquid Glass: 33**) across `website/index.html` and `website/app.js` EN/ZH/AR strings, and extended `website/smoke-check.mjs` to assert focus trap logic, new demo link, pack counts, `52 / 29 / 78` counts, zero `backdrop-filter`, zero `innerHTML`/`outerHTML`, zero physical `margin/padding/border-left/right`, and zero-DOM invariants across all 29 `packages/mp/src/*.ts` modules.
