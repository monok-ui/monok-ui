# Monok UI — uni-app Starter Blueprint (`easycom` + WXSS)

Minimal copy-ready configuration showing how to consume `@monok-ui/mp` easycom SFCs and compiled `@monok-ui/design-sculpted-solid/mp/index.wxss` (`px` preserved, zero global `px -> rpx` conversion).

## Key Wiring

1. Import `@monok-ui/design-sculpted-solid/mp/index.wxss` in `App.vue` `<style>`.
2. Keep the `easycom.custom` rule in `pages.json` so `<mk-button>`, `<mk-switch>`, `<mk-sheet>`, `<mk-action-sheet>`, etc. auto-resolve with zero manual imports.
3. Optional native services: copy `native/bridges/uni-native/uni_modules/monok-native-services` into `uni_modules/` when targeting App-iOS / App-Android UTS (**21/21** parity incl. `triggerHaptic`, `presentActionSheet`, `presentShare`, `clipboard*`, `biometric*`, `openExternalUrl`, `getNetworkSnapshot`, `activateKeepAwake`/`deactivateKeepAwake`/`releaseAllKeepAwake` + WeChat `uni.setKeepScreenOn`, `setOrientationLock`/`unlockOrientation`, `getDevicePowerThermalSnapshot`, `setBrightness`/`restoreBrightness` + `uni.setScreenBrightness`, `getLocaleSnapshot`, `*ScreenSecurity`, `getAppMetaSnapshot` + `uni.getAccountInfoSync`, and `getBatterySnapshot` + `uni.getBatteryInfoSync`).
4. For WeChat `<page-container>`, keep **at most one** active `<mk-sheet>` overlay per page via `OverlayHost` from `@monok-ui/mp`. `@monok-ui/mp` provides **31+** pure zero-DOM models (`overlay-host`, `index-bar`, `countdown`, `swipe-cell`, `carousel`, `picker`, `date-range`, `number-format`, `selection`, `form-validation`, `wizard`, `pagination`, `tag-input`, `relative-time`, `password-strength`, `callout`, `time-field`, `search-field`, `color-swatch`, `navigation-rail`, `range-slider`, `angle-slider`, `grid-list`, `stopwatch`, `shortcut-recorder`, `split-button`, `countdown-button`, `disclosure-group`, `inline-confirm`, plus latest wave additions) and **82+** easycom Vue 3 SFCs.
