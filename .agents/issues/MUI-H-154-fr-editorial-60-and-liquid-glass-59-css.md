# MUI-H-154: Editorial 60 & Liquid Glass 59 Component CSS (`encoded-token-pill`, `csp-nonce-badge`)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave52
- **Created:** 2026-12-26

## Scope
Add 2 component CSS modules (`encoded-token-pill.css`, `csp-nonce-badge.css`) each to:
- `design-packs/editorial/` (`58 -> 60` CSS modules milestone, zero `backdrop-filter`, logical CSS only, `prefers-reduced-motion`, `forced-colors`).
- `design-packs/liquid-glass/` (`57 -> 59` CSS modules, optical blur + `@supports not (backdrop-filter: blur(1px))` + `prefers-reduced-transparency` + `prefers-reduced-motion` + `forced-colors`, logical CSS only).

Update their `scripts/build.ts`, `package.json`, and `README.md`.
