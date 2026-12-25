# MUI-P-185: Fix ArrowUp/ArrowDown disabled-skip origin in core color-swatch.ts

- Status: closed
- Type: bug
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Caught via Helium Wave 35 cross-check: `ArrowUp`/`ArrowDown` disabled-skip in `packages/core/src/machines/color-swatch.ts` searched outward from `currentIdx` instead of `target`, so pressing `ArrowUp` from index `3` over disabled index `1` (`columns=2`) landed on `2` instead of `0`. Updated both branches to continue outward from `target` and added regression test in `goal-w33-search-swatch-rail.test.ts`.
