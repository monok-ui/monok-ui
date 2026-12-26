# MUI-P-264 — Core Subpaths 104 → 106: FocusScope Stack & Selection ActionBar

- **Status**: closed
- **Type**: fr
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Added zero-DOM ES2022 `createFocusScopeStack` (`focus-scope.ts`: topmost-only nested trap guard + restore target tracking) and `createActionBarMachine` (`action-bar.ts`: multi-select batch action bar auto-closing at count 0 with busy-action lock).
