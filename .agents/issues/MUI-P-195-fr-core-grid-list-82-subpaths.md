# MUI-P-195: Core Machine — GridList (React Aria Benchmark, 82 Subpaths Milestone)

- **ID**: `MUI-P-195`
- **Type**: `fr`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Added zero-DOM ES2022 `packages/core/src/machines/grid-list.ts` (`createGridListMachine`) supporting `selectionMode: 'none' | 'single' | 'multiple'`, `keyboardNavigationBehavior: 'arrow' | 'tab'`, `innerFocusActive` child-control navigation, `Shift+Arrow` range selection, `Ctrl/Cmd+A` select-all (skipping disabled), wrap-around typeahead, and `setItems` stale ID pruning — bringing `@monok-ui/core` to **82 named subpaths (83 exports)**.

## Artifacts

- [grid-list.ts](file:///D:/Creative/monok-ui/packages/core/src/machines/grid-list.ts)
- [goal-w38-angle-slider-grid-list.test.ts](file:///D:/Creative/monok-ui/packages/conformance/src/goal-w38-angle-slider-grid-list.test.ts)
