# MUI-H-149: Editorial (56 -> 58 CSS) & Liquid Glass (55 -> 57 CSS)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `json-path-pill.css` and `external-link.css` to both `@monok-ui/design-editorial` (56 -> **58** component CSS modules, zero `backdrop-filter`, logical CSS, `prefers-reduced-motion`, `forced-colors`) and `@monok-ui/design-liquid-glass` (55 -> **57** component CSS modules, optical blur + `@supports not (backdrop-filter: blur(1px))` + `prefers-reduced-transparency` + `prefers-reduced-motion` + `forced-colors`, logical CSS). Updated `scripts/build.ts`, `package.json`, and `README.md` for both packs and rebuilt `dist/`.
