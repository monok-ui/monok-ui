# MUI-P-215: Core Machines — IdleTimer & SplitButton (88 Subpaths Milestone)

- **ID**: `MUI-P-215`
- **Type**: `fr`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Added zero-DOM ES2022 `createStoreMachine` contracts `packages/core/src/machines/idle-timer.ts` (`active -> warning -> idle`, injectable monotonic clock, `ACTIVITY` reset, `PAUSE`/`RESUME`) and `packages/core/src/machines/split-button.ts` (primary action + secondary dropdown trigger FSM with disabled & arrow-open guards), bringing `@monok-ui/core` to **88 named subpaths (89 exports)**.
