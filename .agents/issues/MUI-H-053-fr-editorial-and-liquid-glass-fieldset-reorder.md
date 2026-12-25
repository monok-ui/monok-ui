# MUI-H-053: Editorial (20 Milestone) & Liquid Glass (19) `fieldset` / `reorder-list`

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added `fieldset.css` and `reorder-list.css` to `design-packs/editorial/scripts/build.ts` and `design-packs/editorial/package.json` (**20 component stylesheets**, zero `backdrop-filter`, logical CSS only, `@media (prefers-reduced-motion: reduce)`, `@media (forced-colors: active)`).
- Added `fieldset.css` and `reorder-list.css` to `design-packs/liquid-glass/scripts/build.ts` and `design-packs/liquid-glass/package.json` (**19 component stylesheets**, optical styles + `@supports not (backdrop-filter: blur(1px))` + `@media (prefers-reduced-transparency: reduce)` + `@media (forced-colors: active)` disabling blur, logical CSS only).
- Rebuilt both design packs and updated `design-packs/editorial/README.md` and `design-packs/liquid-glass/README.md`.

## Verification
- `pnpm --filter @monok-ui/design-editorial run build` passed (**20** component CSS files).
- `pnpm --filter @monok-ui/design-liquid-glass run build` passed (**19** component CSS files).
- Static scans confirmed zero `backdrop-filter:` in `design-packs/editorial/dist/*.css` and zero physical `margin/padding/border-left/right` in the new stylesheets.
