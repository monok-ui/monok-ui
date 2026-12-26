# MUI-P-346: Core 134 → 136 — `base64-url` & `csp-nonce` Zero-DOM Subpaths

- **Status:** closed
- **Type:** fr
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Add zero-DOM pure ES2022 `base64-url.ts` (zero `Buffer`/`btoa`/`atob`/`TextEncoder` globals!) and `csp-nonce.ts` (`validateCspNonce` verifying Base64/Base64URL charset and `>= 128` raw entropy bits).
