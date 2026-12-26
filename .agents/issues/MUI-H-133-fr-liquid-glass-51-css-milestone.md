# MUI-H-133: Liquid Glass 51 CSS Milestone (49 -> 51) & Editorial (50 -> 52 CSS)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `slug-preview.css` and `page-slice.css` to both `@monok-ui/design-editorial` (50 -> **52** component stylesheets, zero `backdrop-filter`, logical CSS, `@media (forced-colors: active)`) and `@monok-ui/design-liquid-glass` (49 -> **51** component stylesheets milestone, optical `backdrop-filter` with `@supports not (backdrop-filter: blur(1px))`, `@media (prefers-reduced-transparency: reduce)`, and blur-disabled `@media (forced-colors: active)`). Rebuilt both `dist/` outputs and updated `package.json` and `README.md`.
