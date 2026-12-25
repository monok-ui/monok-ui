# MUI-P-047: Advertise genuine `react-native` implementations across 9 additional manifests

- **Type**: chore
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Verification

- Updated `solid-{progress,rating,number-input,action-sheet,carousel,tag,timeline,avatar-group,banner}.manifest.json` to declare real `rn-ios` (`@monok-ui/react-native`, `.`), rebuilt `registry`, and passed `verify-registry-exports.ts`.
