# MUI-H-045: Interop Demo & WC/MP README Sync

- **Type**: `docs`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added `examples/interop/toolbar-meter-demo.html` demonstrating `<mk-wc-meter>` (low/mid/high optimal targets with a live scrubber updating `data-status` and `--mk-meter-percent`) and `<mk-wc-toolbar>` (single toggle with disabled skipping, multiple toggle, vertical orientation, and live LTR/RTL arrow mirroring) styled with `design-packs/sculpted-solid/dist/index.css` (zero `backdrop-filter`, logical CSS only, `@media (forced-colors: active)`).
- Updated `examples/interop/README.md` (**34** elements + `toolbar-meter-demo.html`).
- Updated `packages/wc/README.md` (**34** elements + `meter` & `toolbar` imports and demo link).
- Updated `packages/mp/README.md` (**42** SFCs + `./pagination` export and category totals: 13 + 12 + 13 + 4 = 42).

## Verification
- `node website/smoke-check.mjs` passed (**189 checks**, including `toolbar-meter-demo.html` asset, module, and zero-`backdrop-filter` checks).
- `pnpm exec tsx scripts/verify-md-links.ts` passed (**120 relative markdown links**).
- Zero `backdrop-filter:` across `examples/interop/*.html`.
