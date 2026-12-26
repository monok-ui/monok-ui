# MUI-H-123: Editorial (46 -> 48 CSS) & Liquid Glass (45 -> 47 CSS) Wave 46 stylesheets

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `file-size.css` and `shortcut-chord.css` to both `@monok-ui/design-editorial` (46 -> 48 component stylesheets, zero `backdrop-filter`, logical CSS, `forced-colors: active`) and `@monok-ui/design-liquid-glass` (45 -> 47 component stylesheets, optical `backdrop-filter` with `@supports not (backdrop-filter: blur(1px))`, `prefers-reduced-transparency: reduce`, and blur-disabled `forced-colors: active`). Rebuilt both `dist/` outputs and updated `package.json` and `README.md`.
