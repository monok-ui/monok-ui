# MUI-P-196: RN & UTS Native Bridge Parity (14/14 KeepAwake)

- **ID**: `MUI-P-196`
- **Type**: `fr`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Wired `activateKeepAwake`, `deactivateKeepAwake`, `releaseAllKeepAwake`, and `getKeepAwakeSnapshot` into `@monok-ui/rn-native` (TypeScript, Swift, Kotlin + Vitest) and all 5 `monok-native-services` UTS files (`interface.uts`, `app-ios`, `app-android`, `mp-weixin` via `wx.setKeepScreenOn`, `web` via guarded `navigator.wakeLock`), maintaining **14/14 native bridge parity**.

## Artifacts

- `native/bridges/rn-native/**`
- `native/bridges/uni-native/uni_modules/monok-native-services/utssdk/**`
