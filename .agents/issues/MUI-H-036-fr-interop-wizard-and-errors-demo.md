# MUI-H-036: Interop Wizard, Error Summary, Shortcuts & Metric Tile Demo

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Created `examples/interop/wizard-and-errors-demo.html` showcasing all 4 Wave 20 Light DOM elements (`mk-wc-error-summary`, `mk-wc-kbd-shortcut`, `mk-wc-wizard`, `mk-wc-metric-tile`) styled with `../../design-packs/sculpted-solid/dist/index.css` and zero `backdrop-filter` CSS declarations.
- Added interactive controls for Crisp/Matte/Warm presets, Light/Dark mode, LTR/RTL direction, macOS vs Windows/Linux hotkey formatting, linear wizard guard, trend cycling, and form validation wired to `mk-wc-error-summary.focusSummary()` plus step-aware anchor navigation.
- Updated `examples/interop/README.md` to reference `wizard-and-errors-demo.html`, document zero `backdrop-filter` demos, and list all **32** `@monok-ui/wc` elements across categorized sections.

## Verification
- `node website/smoke-check.mjs` passed (**176 checks**, including asset, module import, and zero `backdrop-filter` checks for `examples/interop/wizard-and-errors-demo.html`).
- `pnpm exec tsx scripts/verify-md-links.ts` passed.
