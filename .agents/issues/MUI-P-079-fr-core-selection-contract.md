# MUI-P-079: Zero-DOM Range & Multi-Selection Contract (`@monok-ui/core/selection`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add pure zero-DOM `createSelectionMachine` (`single` / `multiple`, Shift-click range selection using anchor key, toggle-all with `allSelected`/`someSelected`/`indeterminate`, disabled key exclusion, memoized `selectedKeys` array) for DataTable, TreeView, Transfer, and List views, plus conformance tests.
