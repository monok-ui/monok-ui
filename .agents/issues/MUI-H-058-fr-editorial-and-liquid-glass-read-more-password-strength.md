# MUI-H-058: Editorial (22) & Liquid Glass (21) `read-more` / `password-strength`

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added `read-more.css` and `password-strength.css` to `design-packs/editorial/scripts/build.ts` and `design-packs/editorial/package.json` (**22 component stylesheets**, zero `backdrop-filter`, logical CSS only, `@media (prefers-reduced-motion: reduce)`, `@media (forced-colors: active)`).
- Added `read-more.css` and `password-strength.css` to `design-packs/liquid-glass/scripts/build.ts` and `design-packs/liquid-glass/package.json` (**21 component stylesheets**, optical styles + `@supports not (backdrop-filter: blur(1px))` + `@media (prefers-reduced-transparency: reduce)` + `@media (prefers-reduced-motion: reduce)` + `@media (forced-colors: active)` disabling blur, logical CSS only).
- Rebuilt both design packs and updated `design-packs/editorial/README.md` and `design-packs/liquid-glass/README.md`.

## Verification
- `pnpm --filter @monok-ui/design-editorial run build` passed (**22** component CSS files).
- `pnpm --filter @monok-ui/design-liquid-glass run build` passed (**21** component CSS files).
- Static scans confirmed zero `backdrop-filter:` in `design-packs/editorial/dist/*.css` and zero physical `margin/padding/border-left/right` in the new stylesheets.
