# MUI-H-143: Editorial (54 -> 56 CSS) & Liquid Glass (53 -> 55 CSS milestone)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `duration-badge.css` and `version-badge.css` to both `@monok-ui/design-editorial` (54 -> **56** component stylesheets, zero `backdrop-filter`, logical CSS, `@media (forced-colors: active)`) and `@monok-ui/design-liquid-glass` (53 -> **55** component stylesheets milestone, optical `backdrop-filter` with `@supports not (backdrop-filter: blur(1px))`, `@media (prefers-reduced-transparency: reduce)`, and blur-disabled `@media (forced-colors: active)`). Rebuilt both `dist/` outputs and updated `package.json` and `README.md`.
