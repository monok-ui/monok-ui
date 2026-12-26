# OSS Benchmark — Wave 71: Responsive Drawer/Dialog & RFC 9110 MIME Security

- **Date:** 2026-12-26
- **Issue:** `MUI-P-364`
- **Sources surveyed:**
  - **Vaul (`vaul-base`) & Base UI Drawer/Dialog** — Cross-library portal conflict avoidance (single `OverlayManager`), flexible modality (`modal: true | 'trap-focus' | false`), focus return to trigger, iOS Safari scroll-lock handling, and `prefers-reduced-motion` transition collapse.
  - **RFC 9110 Section 8.3.1 (Media Type)** — `type/subtype` token syntax, parameter splitting (`charset=...`), OWASP active-content XSS hazards (`text/html`, `image/svg+xml`, `application/xhtml+xml`, `text/javascript`).

## Decisions
1. **`@monok-ui/core/drawer-mode` (`MUI-P-365`)**: Responsive overlay mode switcher (`drawer` below breakpoint, `dialog` at/above breakpoint) preserving `open`, `modal`, controlled dismissal, and `reducedMotion` without silently degrading functionality across resizes.
2. **`@monok-ui/core/mime-type` (`MUI-P-365`)**: Pure RFC 9110 media-type parser, `charset` extractor, wildcard matcher (`image/*`), and `isSafeInline` flag that marks active-content MIME types unsafe for inline rendering.
3. **Native Module #41 (`MonokMimeService`, `MUI-P-367`)**: Mirror `mime-type` identically across pure Swift, pure Kotlin, Expo RN, and all 5 UTS targets (`41/41` parity).
4. **Community Template #42 (`@community/rate-limit-meter`, `MUI-P-368`)**: Zero-core-coupling API rate-limit usage bar showing remaining/limit quota and reset countdown hint.
