# MUI-P-015: Add zero-DOM core machines for CountDown, HoverCard, ContextMenu & FileUpload

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Wave 4 OSS benchmark identified 4 cross-platform interactive contracts missing from `@monok-ui/core`:
- `@monok/countdown@1` (Vant 4 / NutUI 4 precision pause/resume/reset timer + formatter)
- `@monok/hover-card@1` (React Aria `PreviewTrigger` open/close hover delay timer machine)
- `@monok/context-menu@1` (Base UI 1.0 right-click `(x, y)` anchor + touch long-press + menu navigation)
- `@monok/file-upload@1` (React Aria `DropZone`/`FileTrigger` accept/maxSize/maxFiles validation & drag state)

## Plan / Scope

- Create machines under `packages/core/src/machines/`, export from `packages/core/src/index.ts` and `packages/core/package.json`.
- Cover all 4 machines thoroughly in `@monok-ui/conformance`.
