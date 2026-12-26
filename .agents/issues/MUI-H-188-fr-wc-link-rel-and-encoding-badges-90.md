# MUI-H-188: Add `<mk-wc-link-rel-badge>` & `<mk-wc-encoding-badge>` (`88 -> 90` Elements)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave58
- **Created:** 2026-12-26

## Summary
- Added `<mk-wc-link-rel-badge>` (`packages/wc/src/link-rel-badge.ts` + `link-rel-badge-register.ts`):
  - Strict RFC 8288 Web Linking (`Link:`) parser with quote- and angle-bracket-aware splitting (preserves `,`/`;` inside `<...>` URI references, rejects nested/unclosed `<`/`>`, unclosed quotes/escapes).
  - Rejects CRLF/NUL/DEL/C0 controls (allows HTAB per RFC 9110 §5.5) and blocks `javascript:`, `data:`, `vbscript:` URLs (including ASCII control/whitespace obfuscation).
  - First-wins duplicate `rel=` handling, optional `rel` attribute filter, non-destructive Light DOM `[data-part="status"]`/`[data-part="summary"]`, disconnected guard, idempotent registration.
- Added `<mk-wc-encoding-badge>` (`packages/wc/src/encoding-badge.ts` + `encoding-badge-register.ts`):
  - Strict RFC 9110 §12.5.3 `Accept-Encoding` negotiator rejecting CRLF/NUL/DEL/C0 controls, duplicate `q=` parameters, invalid codings/weights.
  - Honors explicit `q=0` exclusions before `*` wildcard matching, handles duplicate codings conservatively (`q=0` wins), returns `identity` for empty headers only when in `supported`, and returns `null` on non-empty malformed-only headers.
  - Supports `tieBreak: 'server' | 'client'` (default `'server'`), non-destructive Light DOM `[data-part="encoding"]`/`[data-part="status"]`, disconnected guard, idempotent registration.
- Exported both elements and `/register` side-effect subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` (`90` elements total).
- Zero `innerHTML` / `outerHTML` in both new components.
- Added tests in `packages/wc/src/wc.test.ts` (**218 passed / 218**).
