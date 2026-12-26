# MUI-H-178: Design Packs Wave 56 (`editorial` 68 & `liquid-glass` 67 Component CSS)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave56
- **Created:** 2026-12-26

## Scope
Add `accept-language-badge.css` and `origin-trust-badge.css` to both design packs using strictly logical CSS properties (0 physical directional properties):
- `@monok-ui/design-editorial` (`66 -> 68` component stylesheets): zero `backdrop-filter`, logical CSS, `prefers-reduced-motion`, `forced-colors`. Updated `scripts/build.ts`, `package.json`, and `README.md`.
- `@monok-ui/design-liquid-glass` (`65 -> 67` component stylesheets): optical blur + `@supports not (backdrop-filter: blur(1px))` + `prefers-reduced-transparency` + `prefers-reduced-motion` + `forced-colors`, logical CSS. Updated `scripts/build.ts`, `package.json`, and `README.md`.
