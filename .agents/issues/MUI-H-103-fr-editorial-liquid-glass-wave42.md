# MUI-H-103: Editorial (38 -> 40 Milestone!) & Liquid Glass (37 -> 39) Design Packs

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `segment-group.css` and `json-tree.css` to both `design-packs/editorial` (38 -> 40 component stylesheets milestone) and `design-packs/liquid-glass` (37 -> 39 component stylesheets), exported subpaths in both `package.json` manifests, rebuilt `dist/`, and synced both pack `README.md` files.

## Design Rules Verified
- **Editorial**: scoped `[data-mk-design="editorial"]`, `--mk-editorial-*` tokens only, zero `backdrop-filter`, logical CSS, `@media (prefers-reduced-motion: reduce)`, `@media (forced-colors: active)`.
- **Liquid Glass**: scoped `[data-mk-design="glass"]`, `--mk-glass-*` tokens only, `@supports not (backdrop-filter: blur(1px))`, `@media (prefers-reduced-transparency: reduce)`, `@media (forced-colors: active)` blur-disable, logical CSS.
