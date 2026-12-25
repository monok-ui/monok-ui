# MUI-P-038: Add UIKit DatePicker presenter & run real Kotlin JVM unit tests on macOS Tahoe

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

1. `MonokDatePickerService.swift` currently validates/clamps ISO dates; add a real `#if canImport(UIKit) && !os(watchOS)` wheel `UIDatePicker` alert presenter matching Android's `DatePickerDialog`.
2. Verify `monok.core` Kotlin services at runtime (not just compile-time!) with a standalone JVM test harness executed on macOS Tahoe JDK 17 (`#RRGGBBAA -> #AARRGGBB`, `DatePicker` leap-year/clamp, `MediaPreview` URL guard, `WheelPicker` index normalization, `MonokToastQueue` bounds!).
