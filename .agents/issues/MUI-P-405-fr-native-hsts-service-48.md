# MUI-P-405: Add shared native module #48 `MonokHstsService` (Swift, Kotlin, RN, UTS)

- **Type:** fr
- **Status:** closed
- **Owner:** Parent
- **Commit:** pending-commit

## Plan
- Add pure Swift `MonokHstsService.swift` + pure Kotlin `MonokHstsService.kt` matching RFC 6797 parsing & preload eligibility.
- Add assertions to `MonokNativeCoreTests.swift` (`49/49`) and `MonokNativeCoreJvmSmoke.kt` (`297`), verify live on macOS Tahoe (`swift test`, `xcodebuild` Simulator, `kotlinc android-36 -Werror`, JDK 17 JVM).
- Wire `isNativeHstsPreloadEligible` / `isHstsPreloadEligible` across `@monok-ui/rn-native` and all 5 `monok-native-services` UTS files (`48/48` parity).
