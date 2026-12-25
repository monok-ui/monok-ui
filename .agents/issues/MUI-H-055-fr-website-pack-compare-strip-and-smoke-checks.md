# MUI-H-055: Website Design Pack Compare Strip & 225 Smoke Checks

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added compact `#pack-compare-strip` inside `website/index.html`, styled with logical CSS and `@media (forced-colors: active)` (zero `backdrop-filter`) in `website/styles.css`, comparing:
  - `Sculpted Solid` (`25 CSS · zero-blur`)
  - `Editorial` (`20 CSS · zero-blur`)
  - `Liquid Glass` (`19 CSS · optical + fallbacks`)
- Localized `#pack-compare-strip` across `EN / 中文 / العربية` inside `website/app.js` using strictly safe `textContent` updates (zero `innerHTML`/`outerHTML`).
- Linked `../examples/interop/reorder-and-fieldset-demo.html` inside `#live-galleries`.
- Extended `website/smoke-check.mjs` to cover the new demo link, policy/a11y/safe-DOM checks on `reorder-and-fieldset-demo.html`, `#pack-compare-strip` cards & localization, and live dist component counts (**225 passing checks**, exceeding `>= 215`).

## Verification
- `node --check website/app.js` passed.
- `node website/smoke-check.mjs` passed (**225 checks**).
- Static scans confirmed zero `backdrop-filter:` in `website/styles.css` and zero `innerHTML`/`outerHTML` in `website/app.js`.
