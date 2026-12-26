# MUI-P-198: Upgrade AngleSlider & GridList to Canonical createStoreMachine

- **ID**: `MUI-P-198`
- **Type**: `chore`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Refactored `angle-slider.ts` and `grid-list.ts` from standalone closures to canonical `createStoreMachine` (`Machine<TSnapshot, TEvent, TProps>`) so React `useMachine`, Vue `useMachine`, and Angular `ngOnDestroy` work seamlessly with StrictMode revival, `useSyncExternalStore`, and Gate-7 memoization checks.
