# MUI-H-118: Editorial (44 -> 46) & Liquid Glass (43 -> 45) Wave 45 CSS stylesheets

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `sticky-header.css` and `stepper-nav.css` to both `@monok-ui/design-editorial` (44 -> 46 component CSS files) and `@monok-ui/design-liquid-glass` (43 -> 45 component CSS files). Rebuilt `dist/` outputs and updated `package.json` subpath exports and `README.md` tables for both design packs.

## Invariants
- Editorial: zero `backdrop-filter`, logical CSS properties only, `@media (prefers-reduced-motion: reduce)`, `@media (forced-colors: active)`.
- Liquid Glass: optical `backdrop-filter`, logical CSS properties only, `@media (prefers-reduced-motion: reduce)`, `@supports not (backdrop-filter: blur(1px))`, `@media (prefers-reduced-transparency: reduce)`, and `@media (forced-colors: active)` disabling blur.
