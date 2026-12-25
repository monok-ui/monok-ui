# MUI-P-065: Android `MonokDatePickerService.kt` `TimePickerDialog` Support & `parseIsoTime` Parity

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Bug
`native/android/src/main/kotlin/monok/core/MonokDatePickerService.kt` ignored `DatePickerMode.TIME` and always displayed `DatePickerDialog`.

## Fix
Add pure Kotlin `TimeParts`, `parseIsoTime`, `formatIsoTime`, and a `TimePickerDialog` branch when `request.mode == DatePickerMode.TIME`.

## Verification
- Tahoe `kotlinc -jvm-target 17 -Werror` + JDK 17 runtime: **`KOTLIN_JVM_RUNTIME_TESTS_PASSED=26`**.
- Updated `registry/verifications/native-services.kotlin-android.json`.
