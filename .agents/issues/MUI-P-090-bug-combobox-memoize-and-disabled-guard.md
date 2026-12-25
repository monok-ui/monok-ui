# MUI-P-090: Memoize `combobox.ts` `filteredItems` & Guard Disabled `HIGHLIGHT`

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Issues Found in Audit
1. `createComboboxMachine` allocated a new `filteredItems` array on every `getSnapshot()` call when filtering options, breaking referential stability under React 19 `useSyncExternalStore`.
2. `HIGHLIGHT` allowed setting `highlightedValue` to a disabled option before `project()` fell back.
