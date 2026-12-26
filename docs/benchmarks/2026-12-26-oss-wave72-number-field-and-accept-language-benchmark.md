# OSS Component Benchmark — Wave 72 (`NumberField` & RFC 9110 `Accept-Language`)

- **Date:** 2026-12-26
- **Scope:** `@monok-ui/core`, `@monok-ui/{react,vue,angular}`, `@monok-ui/design-sculpted-solid`, `MonokNativeCore` (#42)
- **Sources surveyed:** Base UI v1 (`NumberField`), Ark UI / Zag.js (`useNumberInput`), React Aria Components (`useNumberField`, `NumberField`), RFC 9110 §12.5.4 (`Accept-Language` content negotiation)

## Key Findings

### 1. `NumberField` (`spinbutton` vs `textbox` & Floating-Point Drift)
- Native `<input type="number">` behaves inconsistently across locales, mobile keyboards, scroll-wheel increments, and screen readers.
- React Aria documents that `role="spinbutton"` triggers VoiceOver navigation/increment quirks on iOS; pairing `role="textbox"` with `inputMode="decimal"` (or `"numeric"` for integers) plus explicit `aria-valuenow` / `aria-valuemin` / `aria-valuemax` / `aria-valuetext` produces more reliable mobile and desktop narration.
- Both Base UI and Ark UI avoid floating-point step drift (`0.1 + 0.2 = 0.30000000000000004`) by rounding snapped values to the step's decimal precision, and parse localized grouping/decimal separators plus Unicode minus (`\u2212`) on commit.
- **Monok UI decision:** Implement `createNumberFieldMachine` (`@monok-ui/core/number-field`) with zero-DOM ES2022 state management, discrete `INCREMENT`/`DECREMENT`/`STEP_BY` events (so pointer scrubbing stays outside per-frame React `setState`), precision-safe step rounding, and `role="textbox"` + `inputMode` projection.

### 2. RFC 9110 §12.5.4 `Accept-Language` Negotiation
- Naive `header.split(',')[0]` locale detection ignores `q=` weights, fails on `q=0` explicit rejections, mishandles wildcard `*`, and misses BCP-47 prefix fallback (`zh-Hans-CN` -> `zh-Hans` -> `zh`).
- **Monok UI decision:** Add zero-DOM `parseAcceptLanguage` / `negotiateLanguage` (`@monok-ui/core/accept-language`) mirrored by pure Swift/Kotlin `MonokAcceptLanguageService` (#42) across RN and uni-app UTS bridges, completing the RFC 9110 trio alongside `MonokHttpHeaderService` (#39), `MonokETagService` (#40), and `MonokMimeService` (#41).

### 3. Next Candidate (Wave 73)
- `Fieldset` (`<fieldset>` flexbox cross-browser layout bugs & contextual `disabled`/`invalid`/`required` propagation per Base UI / Ark UI `Field.Root`).
