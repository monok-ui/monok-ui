# MUI-H-152: Web Components Wave 52 (`encoded-token-pill`, `csp-nonce-badge` — 78 Elements)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave52
- **Created:** 2026-12-26

## Scope
Add 2 non-destructive Light DOM Web Components to `packages/wc/` (`76 -> 78` elements), each with `/register` side-effect subpath exports in `packages/wc/package.json` and re-exported from `packages/wc/src/index.ts`:
- `encoded-token-pill` (`<mk-wc-encoded-token-pill>`): pure zero-`Buffer` RFC 4648 Base64URL UTF-8 encoder/decoder display enhancer matching `packages/core/src/machines/base64-url.ts`.
- `csp-nonce-badge` (`<mk-wc-csp-nonce-badge>`): W3C CSP Level 3 nonce validator (>=128-bit / 16 raw bytes, Base64/Base64URL charset) matching `packages/core/src/machines/csp-nonce.ts`.

Add unit tests in `packages/wc/src/wc.test.ts`.
