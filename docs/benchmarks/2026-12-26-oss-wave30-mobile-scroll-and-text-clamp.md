# Wave 30 OSS Benchmark: Mobile Scroll Utilities, ReadMore & PasswordStrength

- **Date**: 2026-12-26
- **Issue**: `MUI-P-138`
- **Referenced Projects**: Vant 4 (`PullRefresh`, `BackTop`, `TextEllipsis`), Material 3, Mantine v8 (`PasswordStrength`), WCAG 2.2 touch targets

## Key Findings

1. **`PullRefresh` FSM (`Vant 4`)**
   - Keep gesture distance damped (`pullDistance = raw * damping` capped at `maxPullPx`) inside a zero-DOM FSM (`idle | pulling | armed | refreshing | done`) so React Native, Mini-Programs, and Web share exact trigger/release semantics without blocking native scroll.
2. **`BackTop` Accessibility (`Vant 4`, `Material 3`)**
   - Semantic `<button>`, `>= 44px` touch target, `insetBlockEnd: calc(20px + env(safe-area-inset-bottom, 0px))`, and automatic `prefers-reduced-motion` instant scroll fallback.
3. **`ReadMore` / `TextEllipsis`**
   - Clamps long copy via CSS `-webkit-line-clamp` and toggles with `aria-expanded` + `aria-controls` for screen-reader continuity.
4. **`PasswordStrength`**
   - Deterministic zero-dependency scoring (`0..4`) across length, character classes, and common-password rejection, projecting straight into WHATWG `Meter` (`low: 25`, `high: 75`, `optimum: 100`).
