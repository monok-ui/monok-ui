# MUI-P-143: Guard `countdown.ts` Against `NaN`/`Infinity` & Refresh Starter Blueprints

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add `Number.isFinite` guards to `countdown.ts` (`durationMs`, `remainingMs`, `elapsedMs`, `pad2`), extend `goal-w31-color-virtual-carousel.test.ts` with countdown `NaN` coverage, and refresh `expo-rn-starter`/`uni-app-starter` READMEs for Wave 28–30 parity.
