# MUI-H-172: Design Packs Wave 55 (Editorial 66 & Liquid Glass 65 Component CSS)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave55
- **Created:** 2026-12-26

## Scope
Add `etag-status-pill.css` and `mime-type-badge.css` to both design packs using logical CSS properties only:
- `@monok-ui/design-editorial` (`64 -> 66` component CSS): zero `backdrop-filter`, sharp editorial hairlines, logical CSS only, `@media (prefers-reduced-motion: reduce)`, `@media (forced-colors: active)`. Update `scripts/build.ts`, `package.json`, `README.md`.
- `@monok-ui/design-liquid-glass` (`63 -> 65` component CSS): optical blur + `@supports not (backdrop-filter: blur(1px))` + `@media (prefers-reduced-transparency: reduce)` + `@media (prefers-reduced-motion: reduce)` + `@media (forced-colors: active)`, logical CSS only. Update `scripts/build.ts`, `package.json`, `README.md`.
