# MUI-P-252 — Core Subpaths 100 → 102: UnifiedTimer & InlineNotice

- **Status**: closed
- **Type**: fr
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Added zero-DOM ES2022 `createUnifiedTimerMachine` (`unified-timer.ts`: countdown + count-up, start/pause/resume/reset, `HH:MM:SS` parts, injectable clock) and `createInlineNoticeMachine` (`inline-notice.ts`: dismissible, hover-paused auto-dismiss, acknowledge callback).
