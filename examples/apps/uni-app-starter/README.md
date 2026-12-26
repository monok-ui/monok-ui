# Monok UI — uni-app Starter Blueprint (`easycom` + WXSS)

Minimal copy-ready configuration showing how to consume `@monok-ui/mp` easycom SFCs and compiled `@monok-ui/design-sculpted-solid/mp/index.wxss` (`px` preserved, zero global `px -> rpx` conversion).

## Key Wiring

1. Import `@monok-ui/design-sculpted-solid/mp/index.wxss` in `App.vue` `<style>`.
2. Keep the `easycom.custom` rule in `pages.json` so `<mk-button>`, `<mk-switch>`, `<mk-sheet>`, `<mk-action-sheet>`, etc. auto-resolve with zero manual imports.
3. Optional native services: copy `native/bridges/uni-native/uni_modules/monok-native-services` into `uni_modules/` when targeting App-iOS / App-Android UTS (**35/35** parity incl. `triggerHaptic`, `presentActionSheet`, `presentShare`, `clipboard*`, `biometric*`, `openExternalUrl`, `getNetworkSnapshot`, `*KeepAwake`, `*Orientation`, `getDevicePowerThermalSnapshot`, `*Brightness`, `getLocaleSnapshot`, `*ScreenSecurity`, `getAppMetaSnapshot`, `getBatterySnapshot`, `crypto*`, `getDeviceInfoSnapshot`, `getAccessibilitySnapshot`, `getKeyboardInsetSnapshot`, `getPermissionStatus`, `parseDeepLink`, `validateStorageEnvelope`, `computeContrastRatio`, `parseIsoDate`, `maskPrivacyValue`, `sanitizeFilename`, `escapeCsvCell`, `formatDurationMs`, and `compareSemver2`).
4. For WeChat `<page-container>`, keep **at most one** active `<mk-sheet>` overlay per page via `OverlayHost` from `@monok-ui/mp`. `@monok-ui/mp` provides **49+** pure zero-DOM models and **118+** easycom Vue 3 SFCs (growing continuously via Helium waves).
