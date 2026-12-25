# MUI-H-027: Website RTL Toggle, Logical CSS, Forced-Colors & Flagship Link

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added a live **`LTR / RTL`** segmented toggle (`aria-label="Text direction"`, `data-dir="ltr|rtl"`) to `website/index.html` and persisted selection safely via `try/catch localStorage` (`STORAGE_DIR_KEY`) in `website/app.js` with zero `innerHTML`/`outerHTML`.
- Added `../examples/flagship-app.html` to `#live-galleries` in `website/index.html`.
- Converted physical directional spacing and alignment rules in `website/styles.css` (`left`, `border-left`, `margin-left`, `padding-left`, `padding` shorthand, `text-align: left`, `border-bottom-left/right-radius`) to CSS logical properties, and added `@media (forced-colors: active)` fallback rules with zero `backdrop-filter`.
- Expanded `website/smoke-check.mjs` to assert the RTL toggle, `flagship-app.html` link, zero `backdrop-filter`, zero `innerHTML`/`outerHTML`, zero physical `margin/padding/border-left/right`, presence of `@media (forced-colors: active)`, and persisted `document.documentElement.dir`.

## Verification
- `node --check website/app.js` passed.
- `node website/smoke-check.mjs` passed (**152 checks**).
