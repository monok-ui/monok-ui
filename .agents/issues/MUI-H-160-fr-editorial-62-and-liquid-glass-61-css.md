# MUI-H-160: Editorial 62 & Liquid Glass 61 Component CSS (`input-group`, `spinner`)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave53
- **Created:** 2026-12-26

## Scope
Add 2 component CSS modules (`input-group.css`, `spinner.css`) each to:
- `design-packs/editorial/` (`60 -> 62` CSS modules, zero `backdrop-filter`, logical CSS, `prefers-reduced-motion`, `forced-colors`).
- `design-packs/liquid-glass/` (`59 -> 61` CSS modules, optical blur + `@supports not (backdrop-filter: blur(1px))` + `prefers-reduced-transparency` + `prefers-reduced-motion` + `forced-colors`, logical CSS).

Update `scripts/build.ts`, `package.json`, and `README.md`.
