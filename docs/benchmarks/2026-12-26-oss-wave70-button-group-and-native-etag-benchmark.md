# OSS Benchmark — Wave 70: ButtonGroup, WCAG 2.2 Target Size & RFC 9110 HTTP Header / ETag

- **Date:** 2026-12-26
- **Issue:** `MUI-P-357`
- **Sources surveyed:**
  - **React Aria Components (Adobe)** — `<Toolbar>` / `<Group>` semantic split, required `aria-label` on `role="group"`, arrow-key roving focus, visible `focus-visible` ring.
  - **shadcn/ui (Base UI) & Mantine** — Border-collapsed attached button groups, RTL logical seam radii (`border-start-start-radius` / `border-end-start-radius`), orientation toggle (`horizontal` / `vertical`).
  - **WCAG 2.2 SC 2.5.8 (Target Size — Minimum)** — Interactive hit areas must meet >= `24×24px` CSS pixels (with `32px–44px` recommended for touch surfaces).
  - **RFC 9110 Sections 5.6.2, 8.8.3, 13.1.2** — HTTP `tchar` header name tokens, CRLF injection rejection, strong vs weak `ETag` (`W/"..."`), `If-None-Match` weak comparison, and `Cache-Control` `no-store` precedence.

## Decisions
1. **`@monok-ui/core/button-group` (`MUI-P-358`)**: Model `orientation`, `attached`, `disabled`, `activeIndex`, `minTargetPx` (`>=24`), and accessible `role="group"` / `aria-orientation` snapshot cleanly without DOM coupling.
2. **`@monok-ui/core/http-header` (`MUI-P-358`)**: Pure ES2022 RFC 9110 header validator (`isValidHeaderName`, `isValidHeaderValue`), `parseCacheControlMaxAge`, and safe `parseContentDispositionFilename` (stripping directory traversal & CR/LF).
3. **Native Module #40 Milestone (`MonokETagService`, `MUI-P-360`)**: Pure Swift + Kotlin + Expo RN + 5 UTS targets implementing RFC 9110 `ETag` parsing, weak comparison (`matchesWeak`), and `If-None-Match` list matching (`*` wildcard & comma-delimited quoted tags).
4. **SemVer 2.0.0 Native Sync (`MUI-P-362`)**: Port empty build-identifier rejection (`1.2.3+build..1`, `1.2.3+build.`, `1.2.3+.build`) into `MonokSemverService.{swift,kt}`, `rn-native`, and UTS `mp-weixin`/`web` fallbacks so all 7 layers share identical SemVer 2.0.0 semantics.
5. **Community Template #41 (`@community/webhook-retry-timeline`, `MUI-P-361`)**: Zero-core-coupling retry attempt timeline card (attempt number, HTTP status pill, backoff delay, timestamp).
