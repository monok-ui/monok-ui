# MUI-P-027: Add MediaPreview & WheelPicker shared Swift/Kotlin services (Tahoe verified)

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Complete all 6 shared data-driven OS service contracts documented in `docs/NATIVE_ARCHITECTURE.md`:
- Already shipped & Tahoe verified: `Haptics`, `ActionSheet`, `Alert`, `Toast`, `DatePicker`, `ThemePayload`.
- Adding now: `MonokMediaPreviewService.{swift,kt}` (image/video gallery lightbox request with safe URL validation & index clamping) and `MonokWheelPickerService.{swift,kt}` (multi-column wheel picker schema & index clamping).
