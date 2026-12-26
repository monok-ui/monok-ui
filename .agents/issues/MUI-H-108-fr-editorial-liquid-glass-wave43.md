# MUI-H-108: Editorial (40 -> 42) & Liquid Glass (39 -> 41) Design Packs

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `copy-feedback.css` and `steps-progress.css` to both `design-packs/editorial` (40 -> 42 component stylesheets) and `design-packs/liquid-glass` (39 -> 41 component stylesheets), exported subpaths in both `package.json` manifests, rebuilt `dist/`, and synced both pack `README.md` files.

## Design Rules Verified
- **Editorial**: scoped `[data-mk-design="editorial"]`, `--mk-editorial-*` tokens only, zero `backdrop-filter`, logical CSS, `@media (prefers-reduced-motion: reduce)`, `@media (forced-colors: active)`.
- **Liquid Glass**: scoped `[data-mk-design="glass"]`, `--mk-glass-*` tokens only, `@supports not (backdrop-filter: blur(1px))`, `@media (prefers-reduced-transparency: reduce)`, `@media (forced-colors: active)` blur-disable, logical CSS.
