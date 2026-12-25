# OSS Benchmark — Wave 35 (Safe External Linking, DropZone, ProgressCircle)

- **Date:** 2026-12-26
- **Issue:** `MUI-P-170`
- **Scope check:** Zero charts/data-viz engines, zero rich-text editors, zero `backdrop-filter` defaults.

## Primary Sources Reviewed

1. **Expo Linking (`expo-linking`), iOS `UIApplication.open`, Android `Intent.ACTION_VIEW`**
   - Dynamic URLs opened externally risk Open Redirect, Intent Spoofing (`intent://`), and arbitrary scheme execution (`javascript:`, `file:`, `data:`).
   - Best practice: require `https:` by default, validate hostnames against an explicit exact or `*.domain` allowlist (blocking `evil-domain.com` suffix spoofs), reject embedded credentials (`user:pass@`), reject whitespace/control characters, and cap URL length.
   - **Monok UI decision (`MUI-P-171`):** Add **12th** shared zero-RN/UTS native module `MonokLinkingService.{swift,kt}`, live-verified on macOS Tahoe.

2. **React Aria `<DropZone>` / Ark UI `FileUpload.Dropzone`**
   - Naive `onDragEnter`/`onDragLeave` flickers when dragging across nested child elements; tracking a numeric `dragDepth` counter eliminates flicker.
   - Pair drag lifecycle with MIME/extension filtering and finite file-size rejection before adapters touch DOM `File` objects.
   - **Monok UI decision (`MUI-P-172`):** Add zero-DOM `drop-zone.ts` machine.

3. **Ark UI `Progress.Circle` / HeroUI `ProgressCircle`**
   - Accessible determinate/indeterminate circular indicator (`role="progressbar"`, `aria-valuemin`/`max`/`now`, SVG `strokeDasharray`/`strokeDashoffset` geometry driven purely by CSS tokens — NOT a charting library).
   - **Monok UI decision (`MUI-P-172`):** Add zero-DOM `progress-circle.ts` geometry & ARIA helper.
