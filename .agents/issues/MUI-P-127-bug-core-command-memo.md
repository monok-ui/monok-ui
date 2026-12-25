# MUI-P-127: Memoize `command.ts` `filteredItems` for React 19 `useSyncExternalStore` Stability

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Memoize `filteredItems` inside `createCommandPaletteMachine` (`packages/core/src/machines/command.ts`) via `cachedKey` so repeated `getSnapshot()` calls with a non-empty query return the exact same array reference, preventing React 19 `useSyncExternalStore` render loops.
