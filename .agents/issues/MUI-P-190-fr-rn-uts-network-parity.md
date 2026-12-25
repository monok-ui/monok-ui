# MUI-P-190: Wire MonokNetworkService into @monok-ui/rn-native & monok-native-services UTS (13/13 parity)

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Exposed `getNativeNetworkSnapshot` on `@monok-ui/rn-native` (**9/9** Vitest tests, recomputing `shouldDegradeMedia` defensively) and `getNetworkSnapshot` across all 5 `monok-native-services` UTS files for full **13/13** `MonokNativeCore` bridge parity.
