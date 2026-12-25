# MUI-P-018: Upgrade React Native adapter parity (+10 components incl. ActionSheet JS/Native bridge)

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Bring `@monok-ui/react-native` closer to Tier-1 completeness with core form/display primitives and mobile patterns aligned with `MonokNativeCore`.

## Plan / Scope

- Add `packages/react-native/src/wave4.tsx`: `Checkbox`, `Input`, `Badge`, `Card`, `Progress`, `Rating`, `NoticeBar`, `Result`, `Price`, and `ActionSheet` (delegating to an optional `nativePresenter` driver matching `@monok-ui/rn-native` with pure-JS Sculpted Solid bottom-sheet fallback inside `<PortalHost>`).
- Export from `packages/react-native/src/index.ts` and verify build + conformance test.
