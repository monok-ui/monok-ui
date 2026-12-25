# Wave 32 OSS Benchmark: React Aria TimeField, Radix Themes DataList & Callout

- **Date**: 2026-12-26
- **Issue**: `MUI-P-148`
- **Referenced Projects**: React Aria (`TimeField`), Base UI v1.0, Radix Themes (`DataList`, `Callout`, `Inset`), Ant Design v5

## Key Findings

1. **Segmented `TimeField` (`React Aria`)**
   - Break time values into discrete focusable segments (`hour`, `minute`, optional `second`), each exposing `role="spinbutton"`, `aria-valuemin`, `aria-valuemax`, and `aria-valuenow`.
   - `ArrowLeft`/`ArrowRight` move across segments (mirrored under `dir="rtl"`), `ArrowUp`/`ArrowDown` increment/decrement with wrap-around, and direct numeric input writes cleanly without fragile regex masks.
2. **Semantic `DataList` (`Radix Themes`)**
   - Render key-value metadata strictly as native HTML `<dl>`, `<dt>`, and `<dd>` so screen readers announce label-value relationships accurately without ARIA bloat.
3. **Accessible `Callout` (`Radix Themes`)**
   - Map severity tones (`danger`/`warning` -> `role="alert"` / `aria-live="assertive"` or `polite`; `info`/`success`/`neutral` -> `role="status"` / `aria-live="polite"`) deterministically across Web frameworks.
