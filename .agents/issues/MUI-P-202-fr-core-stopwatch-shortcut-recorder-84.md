# MUI-P-202: Core Machines — Stopwatch & ShortcutRecorder (84 Subpaths Milestone)

- **ID**: `MUI-P-202`
- **Type**: `fr`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Added zero-DOM ES2022 `createStoreMachine` contracts `packages/core/src/machines/stopwatch.ts` (injectable clock, start/pause/lap/reset, memoized lap split deltas) and `packages/core/src/machines/shortcut-recorder.ts` (IME-safe capture, modifier canonicalization, conflict detection against reserved bindings, macOS/Windows display formatting), bringing `@monok-ui/core` to **84 named subpaths (85 exports)**.
