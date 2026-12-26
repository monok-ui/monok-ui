# MUI-P-369 — Remove duplicate `ParseCacheControlMaxAge` / `parseCacheControlMaxAge` in UTS `mp-weixin` & `web`

- **Type:** bug
- **Status:** closed
- **Owner:** parent
- **Commit:** pending-commit

## Summary
While wiring `MonokMimeService` (#41) into `utssdk/{mp-weixin,web}/index.uts`, found duplicate `ParseCacheControlMaxAge` imports and duplicate `export const parseCacheControlMaxAge` declarations left behind from the Wave 70 revert/re-apply cycle.

## Changes
- Removed duplicate `ParseCacheControlMaxAge` import and duplicate `parseCacheControlMaxAge` export from:
  - `native/bridges/uni-native/uni_modules/monok-native-services/utssdk/mp-weixin/index.uts`
  - `native/bridges/uni-native/uni_modules/monok-native-services/utssdk/web/index.uts`
