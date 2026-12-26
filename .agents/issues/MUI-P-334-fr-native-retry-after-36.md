# MUI-P-334: Native Core #36 — `MonokRetryAfterService` (RFC 9110 Parser)

- **Status:** closed
- **Type:** fr
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Add pure Swift/Kotlin `MonokRetryAfterService` (#36) parsing RFC 9110 `delta-seconds` integers and clamping safely (`0 .. maxSeconds`). Bridge `36/36` into `@monok-ui/rn-native` and all 5 UTS files, verify live on macOS Tahoe.

## Outcome
Verified live on macOS Tahoe: `swift test` **37/37** (0.018s, warning-free Swift 6), iOS Simulator `** BUILD SUCCEEDED **`, `kotlinc -jvm-target 17 -Werror` against `android-36/android.jar` **0 warnings**, JDK 17 JVM runtime **211/211** (`KOTLIN_JVM_RUNTIME_TESTS_PASSED=211`). `@monok-ui/rn-native` **32/32** Vitest (**36/36** parity across RN + 5 UTS files).
