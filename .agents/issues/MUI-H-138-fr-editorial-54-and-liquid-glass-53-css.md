# MUI-H-138: Editorial (52 -> 54 CSS) & Liquid Glass (51 -> 53 CSS)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `csv-preview.css` and `quota-ratio.css` to both `@monok-ui/design-editorial` (52 -> **54** component stylesheets, zero `backdrop-filter`, logical CSS, `@media (forced-colors: active)`) and `@monok-ui/design-liquid-glass` (51 -> **53** component stylesheets, optical `backdrop-filter` with `@supports not (backdrop-filter: blur(1px))`, `@media (prefers-reduced-transparency: reduce)`, and blur-disabled `@media (forced-colors: active)`). Rebuilt both `dist/` outputs and updated `package.json` and `README.md`.
