# MUI-P-059: SSR-Safe DOM `live-announcer` Singleton

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Verification
- Added `packages/dom/src/live-announcer.ts` (`announce`, `clearAnnouncements`, `destroyLiveAnnouncer`) exported from `packages/dom/src/index.ts`.
- Verified repeat-message ZWSP toggle and cleanup in `goal-w15-a11y-primitives.test.ts`.
