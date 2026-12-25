# Wave 26 OSS CSS Polish Notes

- **Date**: 2026-12-26
- **Issue**: `MUI-P-123`
- **Scope**: `design-packs/sculpted-solid` (`wave26.css` — 25 component stylesheets)

## Adopted Modern CSS Primitives

1. **`scrollbar-gutter: stable`**: Prevents horizontal layout shift (CLS) when tables, dialogs, or scroll containers cross overflow thresholds.
2. **`field-sizing: content`**: Progressive enhancement for auto-growing `<textarea>` controls with `min-block-size`/`max-block-size` caps (`lh` units), zero JS measurement.
3. **`@media (prefers-contrast: more)`**: Deepens structural hairlines to `2px` solid contrast without sacrificing Sculpted Solid's zero-blur surface language.
4. **First-class styling for Waves 17–25**: Covers `sortable-table`, `meter`, `toolbar`, `reorder-list`, `breadcrumbs`, `fieldset`, `tag-input`, `wizard`, `metric-tile`, and `kbd-shortcut` using strictly `--mk-solid-*` tokens, logical CSS properties, and `@media (forced-colors: active)` fallbacks.
