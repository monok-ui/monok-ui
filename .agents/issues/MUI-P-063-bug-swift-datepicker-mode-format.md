# MUI-P-063: Fix `MonokDatePickerService.swift` Hardcoded `yyyy-MM-dd` Format in `.time` / `.datetime` Modes

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Bug
In `native/ios/Sources/MonokNativeCore/MonokDatePickerService.swift`, `present(request:completion:)` hardcoded `dateFormat = "yyyy-MM-dd"` even when `request.mode` was `.time` or `.datetime`, causing initial values like `"14:30"` to be ignored and confirmed results to drop time components. Also clamping compared non-date strings against `minIso`/`maxIso`.

## Fix
Extract pure static helpers `dateFormat(for:)` and `formatOutput(date:mode:minIso:maxIso:)` so `.date` uses `"yyyy-MM-dd"` (with `clampIsoDate`), `.time` uses `"HH:mm"`, and `.datetime` uses `"yyyy-MM-dd'T'HH:mm"`.

## Verification
- Tahoe Swift 6.3.3 `swift test`: **9/9 passed** (0.005s).
- Tahoe Xcode 26.6 universal `arm64+x86_64` `iPhoneSimulator26.5.sdk`: **`** BUILD SUCCEEDED **`**.
