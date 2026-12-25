# MUI-P-136: Harden Gate 7 (`verify-adapter-invariants.ts`) for Helper Allocations in `project`

- **Type**: `chore`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Upgrade Gate 7 rule #3 so it catches unmemoized helper calls (`build*`, `filter*`, `compute*`, `derive*`) inside `project`/`projectSnapshot` when neither `cachedKey` nor closure `last*Key` memoization is present.
