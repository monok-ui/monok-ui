# MUI-P-313: Native Core #33 — `MonokCsvEscapeService` (OWASP Formula-Safe RFC 4180 CSV)

- **Status:** closed
- **Type:** fr
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Add pure Swift/Kotlin `MonokCsvEscapeService` (#33) neutralizing OWASP dangerous leading characters (`=`, `+`, `-`, `@`, `\t`, `\r`, `\n`, and full-width `＝`, `＋`, `－`, `＠`) with single-quote prefixing and RFC 4180 double-quote escaping. Wire through `@monok-ui/rn-native` and all 5 UTS files (`monok-native-services`). Verify live on macOS Tahoe.

## Outcome
Verified live on macOS Tahoe: `swift test` **34/34** (0.017s, warning-free Swift 6), iOS Simulator `** BUILD SUCCEEDED **`, `kotlinc -jvm-target 17 -Werror` against `android-36/android.jar` **0 warnings**, JDK 17 JVM runtime **194/194** (`KOTLIN_JVM_RUNTIME_TESTS_PASSED=194`). `@monok-ui/rn-native` **29/29** Vitest tests passing (**33/33** parity across RN + 5 UTS files).
