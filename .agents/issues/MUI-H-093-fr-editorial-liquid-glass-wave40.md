# MUI-H-093: Editorial (34 -> 36) & Liquid Glass (33 -> 35) Design Packs

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `disclosure-group.css` and `inline-confirm.css` to both `design-packs/editorial` (34 -> 36 component stylesheets) and `design-packs/liquid-glass` (33 -> 35 component stylesheets), exported subpaths in both `package.json` manifests, rebuilt `dist/`, and synced both pack `README.md` files.

## Design Rules Verified
- **Editorial**: scoped `[data-mk-design="editorial"]`, `--mk-editorial-*` tokens only, zero `backdrop-filter`, logical CSS, `@media (prefers-reduced-motion: reduce)`, `@media (forced-colors: active)`.
- **Liquid Glass**: scoped `[data-mk-design="glass"]`, `--mk-glass-*` tokens only, `@supports not (backdrop-filter: blur(1px))`, `@media (prefers-reduced-transparency: reduce)`, `@media (forced-colors: active)` blur-disable, logical CSS.
