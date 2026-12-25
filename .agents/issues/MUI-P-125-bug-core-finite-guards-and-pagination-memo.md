# MUI-P-125: Fix `NaN`/`Infinity` Guards in `slider`, `stepper`, `rating` & Memoize `pagination.tokens`

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
- Guard `Number.isFinite` in `slider.ts` (`raw`, `step`), `stepper.ts` (`raw` fallback when `min === -Infinity`), `rating.ts` (`raw`, `max`), and `pagination.ts` (`rawPage`, `totalItems`, `pageSize`, `nextPage`).
- Memoize `pagination.ts` `tokens` array via `cachedKey` so repeated `getSnapshot()` calls preserve referential equality for React 19 `useSyncExternalStore`.
- Add regression test `packages/conformance/src/goal-w27-finite-and-pagination-memo.test.ts`.
