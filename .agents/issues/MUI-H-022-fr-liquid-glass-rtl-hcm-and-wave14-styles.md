# MUI-H-022: Liquid Glass RTL Logical CSS, Forced-Colors & Wave 14 Styles

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Audited `design-packs/liquid-glass/scripts/build.ts` to replace physical directional CSS properties with CSS logical properties (`border-end-*-radius`, `inset-inline-end`, `inset-block-end`, `border-inline-start`, `margin-block-*`, `padding-inline-*`), `[dir="rtl"]` switch thumb transform flipping, and `[dir="rtl"]` toast safe-area inset mirroring.
- Added `@media (forced-colors: active)` rules across all optical surfaces disabling `backdrop-filter` and switching cleanly to `Canvas`, `CanvasText`, `ButtonText`, `Highlight`, `HighlightText`, and `GrayText`.
- Added and exported 2 scoped optical `[data-mk-design="glass"]` (`--mk-glass-*`) stylesheets: `carousel.css` and `avatar-group.css`, each shipping `@supports not (backdrop-filter: blur(1px))` and `@media (prefers-reduced-transparency: reduce)` solid fallbacks, included in `dist/index.css` and `design-packs/liquid-glass/package.json`.
- Maintained `>= 4.5:1` WCAG AA contrast.
