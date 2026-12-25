# MUI-H-021: Editorial RTL Logical CSS, Forced-Colors & Wave 14 Styles

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Audited `design-packs/editorial/scripts/build.ts` to replace physical directional CSS properties with CSS logical properties (`margin-block-*`, `padding-block-*`, `padding-inline-*`, `border-block-*`, `border-inline-*`, `inset-inline-end`, `inset-block-end`, `text-align: start`) plus `[dir="rtl"]` safe-area mirroring for toast viewports and mobile WebView `touch-action` / `safe-area-inset-bottom` ergonomics.
- Added `@media (forced-colors: active)` Windows High Contrast Mode system-color rules (`Canvas`, `CanvasText`, `Highlight`, `HighlightText`, `ButtonText`, `GrayText`) across all editorial component stylesheets.
- Added and exported 3 scoped zero-blur `[data-mk-design="editorial"]` (`--mk-editorial-*`) stylesheets: `carousel.css`, `timeline.css`, and `code-block.css`, included in `dist/index.css` and `design-packs/editorial/package.json`.
- Maintained zero `backdrop-filter` across all `design-packs/editorial/dist/*.css` and `>= 4.5:1` WCAG AA contrast.
