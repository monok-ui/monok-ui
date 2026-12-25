# Wave 28 OSS Benchmark: Async Field Validation & Cross-Platform Native Share

- **Date**: 2026-12-26
- **Issue**: `MUI-P-128`
- **Referenced Projects**: TanStack Form, React Hook Form, SwiftUI `ShareLink`, Android Sharesheet (`Intent.ACTION_SEND`), Expo Sharing

## Key Findings

1. **Race-Free Async Field Validation (`TanStack Form`, `React Hook Form`)**
   - Network responses can arrive out of order (Request A for `"user"` arrives after Request B for `"username"`).
   - Combining **3 layers** eliminates all race conditions:
     1. **Debounce** (`debounceMs`) to avoid spamming the API per keystroke
     2. **`AbortController`** to cancel obsolete in-flight `fetch` calls at the transport layer (suppressing intentional `AbortError` rejections)
     3. **Monotonic sequence counter (`seq`)** so even custom promises ignoring `AbortSignal` can never overwrite newer field validation state.

2. **Cross-Platform Native Share Sheet (`SwiftUI ShareLink`, Android `ACTION_SEND`)**
   - Sharing is a pure data-driven system capability (zero arbitrary JS children): `{ title?, text?, url?, anchor? }`.
   - Security hardening: validate non-empty payload and restrict URL schemes strictly to `http:`/`https:` before forwarding to `UIActivityViewController` (with iPad popover anchor!) or `Intent.createChooser`.
