# MUI-H-024: `@monok-ui/mp` Pure DateRange Model & 5 Easycom SFCs

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added pure ES2022 zero-DOM `packages/mp/src/date-range.ts` (`createDateRangeModel`, `createDateRangePresets`, `isValidIsoDate`, `compareIsoDates`, `clampIsoDate`, `addDaysToIsoDate`, `calculateDayCount`) with strict ISO `YYYY-MM-DD` validation (including leap years), automatic start/end swap when selecting an earlier end date, min/max clamping, `clear`, and inclusive `dayCount`.
- Exported `./date-range` from `packages/mp/package.json` and re-exported from `packages/mp/src/index.ts`.
- Added unit tests in `packages/mp/src/mp.test.ts`.
- Added 5 Vue 3 easycom SFCs under `packages/mp/sfc/` (total 25 SFCs): `mk-date-range.vue`, `mk-card.vue`, `mk-list-cell.vue`, `mk-search-bar.vue` (IME-safe emit/confirm + clear/cancel), and `mk-progress.vue` (linear bar with clamped `percent` and `indeterminate` mode).
