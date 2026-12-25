# MUI-P-110: Pure Zero-DOM `i18n`, `meter`, `reorder` & `toolbar` Modules (`@monok-ui/core`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add 4 zero-DOM ES2022 contracts to `@monok-ui/core` (56 -> **60 core subpaths**):
- `./i18n` (`resolveDirection`, `normalizeLocale`, `formatMessage`, `createTranslator` with `en-US` / `zh-CN` / `ar`)
- `./meter` (`computeMeterState` following HTML5 `<meter>` optimum/low/high algorithm)
- `./reorder` (`createReorderMachine`, `moveItem`, `moveItemByDelta` with WCAG 2.5.7 single-pointer + Escape-revert keyboard drag & announcements)
- `./toolbar` (`createToolbarMachine` with WAI-ARIA APG roving tabindex, RTL horizontal arrow mirroring, and single/multiple ToggleGroup mode)
