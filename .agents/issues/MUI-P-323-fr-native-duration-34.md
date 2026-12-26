# MUI-P-323: Native Core #34 — `MonokDurationService` (Humanized Milliseconds Parity)

- **Status:** closed
- **Type:** fr
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Add pure Swift/Kotlin `MonokDurationService` (#34) matching `@monok-ui/core` `formatDurationMs` (`maxUnits`, `compact`, finite/negative guards). Wire into `@monok-ui/rn-native` and all 5 UTS files, verify live on macOS Tahoe.

## Outcome
Verified live on macOS Tahoe: `swift test` **35/35** (0.017s, warning-free Swift 6), iOS Simulator `** BUILD SUCCEEDED **`, `kotlinc -jvm-target 17 -Werror` against `android-36/android.jar` **0 warnings**, JDK 17 JVM runtime **200/200 milestone** (`KOTLIN_JVM_RUNTIME_TESTS_PASSED=200`). `@monok-ui/rn-native` **30/30** Vitest milestone (**34/34** parity across RN + 5 UTS files).
