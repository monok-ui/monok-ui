# MUI-P-091: Add CJK IME Guards to React `Tooltip`, `Popover`, `HoverCard`, `ContextMenu`, `FileUpload` & `Fab`

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Mechanical IME guard audit flagged `packages/react/src/overlays.tsx` and `packages/react/src/wave4.tsx`. Added `isImeComposing(event)` checks on every `Enter`/`Escape` keydown handler across `Tooltip`, `Popover`, `HoverCard`, `ContextMenu`, `FileUpload`, and `Fab`.
