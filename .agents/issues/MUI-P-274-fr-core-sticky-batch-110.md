# MUI-P-274 — Core Subpaths 108 → 110 Milestone: StickyHeader & BatchSelect

- **Status**: closed
- **Type**: fr
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Added zero-DOM ES2022 `sticky-header.ts` (scroll hysteresis avoiding border flicker around threshold) and `batch-select.ts` (Shift-range, toggle, select-all, clear with memoized `selectedIds` snapshot arrays).