# MUI-P-132: Extend uni-app UTS Plugin with `presentShare` (`app-ios`, `app-android`, `mp-weixin`, `web`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Expose `presentShare` across all 5 UTS files under `native/bridges/uni-native/uni_modules/monok-native-services/utssdk/` delegating to shared Swift/Kotlin `MonokShareService` on App targets, with strict `http`/`https` URL safety checks and graceful fallback on MP-Weixin/Web.
