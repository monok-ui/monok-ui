# MUI-P-328: Native Core #35 Milestone — `MonokSemverService` (Full SemVer 2.0.0 Precedence)

- **Status:** closed
- **Type:** fr
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Add pure Swift/Kotlin `MonokSemverService` (#35 milestone) implementing exact SemVer 2.0.0 parsing and prerelease comparison (ignoring `+build` metadata, numeric < non-numeric). Bridge 35/35 into `@monok-ui/rn-native` and all 5 UTS files, verify live on macOS Tahoe.

## Outcome
Verified live on macOS Tahoe: `swift test` **36/36** (0.017s, warning-free Swift 6), iOS Simulator `** BUILD SUCCEEDED **`, `kotlinc -jvm-target 17 -Werror` against `android-36/android.jar` **0 warnings**, JDK 17 JVM runtime **206/206** (`KOTLIN_JVM_RUNTIME_TESTS_PASSED=206`). `@monok-ui/rn-native` **31/31** Vitest (**35/35** milestone parity across RN + 5 UTS files).
