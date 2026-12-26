# Monok UI — uni-app Starter Blueprint (`easycom` + WXSS)

Minimal copy-ready configuration showing how to consume `@monok-ui/mp` easycom SFCs and compiled `@monok-ui/design-sculpted-solid/mp/index.wxss` (`px` preserved, zero global `px -> rpx` conversion).

## Key Wiring

1. Import `@monok-ui/design-sculpted-solid/mp/index.wxss` in `App.vue` `<style>`.
2. Keep the `easycom.custom` rule in `pages.json` so `<mk-button>`, `<mk-switch>`, `<mk-sheet>`, `<mk-action-sheet>`, etc. auto-resolve with zero manual imports.
3. Optional native services: copy `native/bridges/uni-native/uni_modules/monok-native-services` into `uni_modules/` when targeting App-iOS / App-Android UTS (**38/38** parity incl. `triggerHaptic`, `presentActionSheet`, `presentShare`, `clipboard*`, `biometric*`, `openExternalUrl`, `getNetworkSnapshot`, `*KeepAwake`, `*Orientation`, `getDevicePowerThermalSnapshot`, `*Brightness`, `getLocaleSnapshot`, `*ScreenSecurity`, `getAppMetaSnapshot`, `getBatterySnapshot`, `crypto*`, `getDeviceInfoSnapshot`, `getAccessibilitySnapshot`, `getKeyboardInsetSnapshot`, `getPermissionStatus`, `parseDeepLink`, `validateStorageEnvelope`, `computeContrastRatio`, `parseIsoDate`, `maskPrivacyValue`, `sanitizeFilename`, `escapeCsvCell`, `formatDurationMs`, `compareSemver2`, `parseRetryAfter`, `resolveJsonPointer`, `encodeBase64Url`, and `decodeBase64Url`).
4. For WeChat `<page-container>`, keep **at most one** active `<mk-sheet>` overlay per page via `OverlayHost` from `@monok-ui/mp`. `@monok-ui/mp` provides **51** pure zero-DOM models and **122** easycom Vue 3 SFCs.
