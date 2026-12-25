# MUI-P-164: Fix NaN bounds in splitter.ts and calendar rollover in date-range.ts

- Status: closed
- Type: bug
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Bugs Fixed
1. `packages/core/src/machines/splitter.ts`: `minRatio: NaN` or `maxRatio: NaN` returned `NaN`; `stepSplitRatio(current, NaN)` silently reset the split pane to the midpoint instead of keeping clamped `current`.
2. `packages/core/src/machines/date-range.ts`: `resolveDateRangePreset('today', '2026-02-31')` silently rolled over via JS `Date` to `2026-03-03` instead of rejecting impossible calendar dates via strict YYYY-MM-DD round-trip validation.
