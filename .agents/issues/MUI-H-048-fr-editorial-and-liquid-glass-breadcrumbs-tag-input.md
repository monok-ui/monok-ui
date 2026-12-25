# MUI-H-048: Editorial (16 -> 18) & Liquid Glass (15 -> 17) Modules

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added `breadcrumbs.css` and `tag-input.css` to `design-packs/editorial/scripts/build.ts`, `design-packs/editorial/package.json`, and `design-packs/editorial/README.md` (**18 component stylesheets**), keeping zero `backdrop-filter`, strictly `--mk-editorial-*` tokens, logical CSS properties, `@media (prefers-reduced-motion: reduce)`, and `@media (forced-colors: active)`.
- Added `breadcrumbs.css` and `tag-input.css` to `design-packs/liquid-glass/scripts/build.ts`, `design-packs/liquid-glass/package.json`, and `design-packs/liquid-glass/README.md` (**17 component stylesheets**), with optical `--mk-glass-*` styling, logical CSS properties, `@supports not (backdrop-filter: blur(1px))`, `@media (prefers-reduced-transparency: reduce)`, and `@media (forced-colors: active)` disabling blur.
- Rebuilt both design packs into `dist/`.

## Verification
- `pnpm --filter @monok-ui/design-editorial run build` passed (**18 component stylesheets**).
- `pnpm --filter @monok-ui/design-liquid-glass run build` passed (**17 component stylesheets**).
- Static scan confirmed zero `backdrop-filter:` in `design-packs/editorial/dist/*.css` and zero physical `margin/padding/border-left/right` in both packs' `dist/*.css`.
