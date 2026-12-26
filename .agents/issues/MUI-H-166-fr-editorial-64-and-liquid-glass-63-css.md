# MUI-H-166: Editorial 64 & Liquid Glass 63 Component CSS (`button-group`, `http-cache-badge`)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave54
- **Created:** 2026-12-26

## Scope
Add 2 component CSS modules (`button-group.css`, `http-cache-badge.css`) each to:
- `design-packs/editorial/` (`62 -> 64` CSS modules, zero `backdrop-filter`, logical CSS only, `prefers-reduced-motion`, `forced-colors`).
- `design-packs/liquid-glass/` (`61 -> 63` CSS modules, optical blur + `@supports not (backdrop-filter: blur(1px))` + `prefers-reduced-transparency` + `prefers-reduced-motion` + `forced-colors`, logical CSS only).

Update `scripts/build.ts`, `package.json`, and `README.md`.
