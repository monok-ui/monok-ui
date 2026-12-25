# MUI-P-051: Pure Kotlin `toAndroidArgbHex` Helper & Tahoe JDK 17 Assertions

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Extract pure Kotlin `toAndroidArgbHex(hex: String): String?` in `native/android/src/main/kotlin/monok/core/MonokThemePayload.kt`, route `parseColorOrNull` through it, add thorough `#RGB`, `#RRGGBB`, `#RRGGBBAA -> #AARRGGBB`, and invalid-input assertions to `MonokNativeCoreJvmSmoke.kt`, and verify live on the macOS Tahoe VM (`kotlinc -Werror` + JDK 17 runtime).

## Verification
- Tahoe `kotlinc -jvm-target 17 -Werror` + `java -cp "$OUT:$STDLIB:$ANDROID_JAR" monok.core.MonokNativeCoreJvmSmokeKt` -> **`KOTLIN_JVM_RUNTIME_TESTS_PASSED=22`**.
- Updated `registry/verifications/native-services.kotlin-android.json`.
