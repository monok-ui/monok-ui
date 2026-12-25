# MUI-P-064: React Native Wave 15 Parity (`Editable`, `EmptyState`, `LiveRegion`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add `Editable` (zero-DOM `createEditableMachine`) and `LiveRegion` (`accessibilityLiveRegion`) under `packages/react-native/src/wave15.tsx` (reusing existing `EmptyState` from `wave8.tsx`) and export from `packages/react-native/src/index.ts`.

## Verification
- `pnpm --filter @monok-ui/react-native run build` passed.
- Added `rn-ios` targets to `solid-editable`, `solid-live-region`, and `solid-empty-state` manifests (`verify-registry-exports`: **200/200 PASS**).
