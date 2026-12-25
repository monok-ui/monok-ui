# MUI-P-094: Fix RTL Logical Indentation & Text Alignment in React/Vue `TreeView`

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Replaced hardcoded inline `paddingLeft` and `textAlign: 'left'` in `packages/react/src/wave7.tsx` (`TreeView`) and `packages/vue/src/wave9-parity.ts` (`MkTreeView`) with CSS logical properties (`paddingInlineStart`, `textAlign: 'start'`) so nested tree hierarchies mirror properly under `dir="rtl"`.
