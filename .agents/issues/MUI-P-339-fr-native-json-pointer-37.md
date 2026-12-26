# MUI-P-339: Native Core #37 — `MonokJsonPointerService` (RFC 6901 & Safe Key Guard)

- **Status:** closed
- **Type:** fr
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Add pure Swift/Kotlin `MonokJsonPointerService` (#37) implementing RFC 6901 escape/unescape (`~0` / `~1`) and forbidden key checks (`__proto__`, `constructor`, `prototype`). Bridge `37/37` into `@monok-ui/rn-native` and all 5 UTS files, verify live on macOS Tahoe.

## Outcome
Verified live on macOS Tahoe: `swift test` **38/38** (0.017s, warning-free Swift 6), iOS Simulator `** BUILD SUCCEEDED **`, `kotlinc -jvm-target 17 -Werror` against `android-36/android.jar` **0 warnings**, JDK 17 JVM runtime **217/217** (`KOTLIN_JVM_RUNTIME_TESTS_PASSED=217`). `@monok-ui/rn-native` **33/33** Vitest (**37/37** parity across RN + 5 UTS files).
