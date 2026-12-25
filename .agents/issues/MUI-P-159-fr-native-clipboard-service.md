# MUI-P-159: 10th shared native module MonokClipboardService (Tahoe verified)

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added pure Swift/Kotlin `MonokClipboardService.{swift,kt}` (Android 13 `EXTRA_IS_SENSITIVE`, iOS `localOnly`/`expirationDate`/silent `hasStrings`, 1 MiB UTF-8 cap, positive TTL guard), wired into `@monok-ui/rn-native` (TS/Swift/Kotlin + Vitest) and all 5 `monok-native-services` UTS files. Verified live on macOS Tahoe: `swift test` **11/11** (0.006s), `xcodebuild` Simulator `** BUILD SUCCEEDED **`, `kotlinc android-36 -Werror` **0 warnings**, JDK 17 JVM **41/41**.
