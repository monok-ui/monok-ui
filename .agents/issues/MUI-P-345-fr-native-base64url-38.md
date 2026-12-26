# MUI-P-345: Native Core #38 — `MonokBase64UrlService` (RFC 4648 UTF-8 Codec)

- **Status:** closed
- **Type:** fr
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Add pure Swift/Kotlin `MonokBase64UrlService` (#38) implementing UTF-8 RFC 4648 Section 5 Base64URL encoding/decoding (no `=`, `+` -> `-`, `/` -> `_`). Bridge `38/38` into `@monok-ui/rn-native` and all 5 UTS files, verify live on macOS Tahoe.

## Outcome
Verified live on macOS Tahoe: `swift test` **39/39** (0.017s, warning-free Swift 6), iOS Simulator `** BUILD SUCCEEDED **`, `kotlinc -jvm-target 17 -Werror` against `android-36/android.jar` **0 warnings**, JDK 17 JVM runtime **224/224** (`KOTLIN_JVM_RUNTIME_TESTS_PASSED=224`). `@monok-ui/rn-native` **34/34** Vitest (**38/38** parity across RN + 5 UTS files).
