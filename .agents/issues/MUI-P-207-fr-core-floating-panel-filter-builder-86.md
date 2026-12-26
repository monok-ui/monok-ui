# MUI-P-207: Core Machines — FloatingPanel & FilterBuilder (86 Subpaths Milestone)

- **ID**: `MUI-P-207`
- **Type**: `fr`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Added zero-DOM ES2022 `createStoreMachine` contracts `packages/core/src/machines/floating-panel.ts` (Ark UI `FloatingPanel`: bounds-clamped drag/resize, minimize/maximize/restore geometry memory, `NaN`/`Infinity` guards) and `packages/core/src/machines/filter-builder.ts` (structured filter pills, add/update/remove/clear/undo, query serialization, memoized array projection), bringing `@monok-ui/core` to **86 named subpaths (87 exports)**.
