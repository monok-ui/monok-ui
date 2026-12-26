# MUI-H-192: Edge Audit for `wc/csp-audit-badge`, `wc/range-header-badge`, `mp/link-header`, `mp/content-encoding`, & Read-Only `core`

- **Status:** closed
- **Commit:** pending-commit
- **Type:** bug
- **Owner:** helium-wave58
- **Created:** 2026-12-26

## Fixes Applied (Disjoint Ownership)
- `packages/wc/src/csp-audit-badge.ts`:
  - Replaced JS `.trim()` / `/\s+/` with RFC 9110 HTTP OWS `[ \t]` trimming/splitting so non-ASCII whitespace (e.g. `\u00a0`) is not silently accepted as token whitespace.
  - Extended `data:` script check to `v === 'data:' || v.startsWith('data:')` so `data:text/javascript,...` sources are flagged as `data-script`.
- `packages/wc/src/range-header-badge.ts`:
  - Replaced JS `.trim()` with HTTP OWS `[ \t]` trimming so `\u00a0` / `\ufeff` / `\u2028` / `\u2029` are rejected rather than silently stripped.
- `packages/mp/src/link-header.ts`:
  - Made `splitQuoteAware` angle-bracket-aware (`inAngle`) so `,` and `;` inside `<...>` URI references per RFC 8288 §3 are preserved instead of corrupting entries.
  - Rejected nested/stray `<` or `>` characters inside target URLs (`isBlockedLinkTarget`).
  - Generalized quoted-pair unescaping from `/\\(["\\])/g` to `/\\(.)/g` (control chars already rejected).
- `packages/mp/src/content-encoding.ts`:
  - Returned `null` instead of falling back to `identity` when a non-empty `Accept-Encoding` header produces zero valid ranges (prevents malformed `identity;q=0;q=0` from silently re-enabling `identity`).
- Added regression tests in `packages/wc/src/wc.test.ts` and `packages/mp/src/mp.test.ts`.

## Read-Only Upstream Findings (`packages/core`, NOT edited)
1. **`packages/core/src/machines/highlight-match.ts`**:
   - **Unicode case-fold offset drift (`GAP`)**: lines 29 & 34 call `toLowerCase()` and slice original `text.slice(start, end)` assuming 1:1 UTF-16 length mapping. Expanding characters such as `'İ'` (U+0130 → `'i\u0307'`) shift all subsequent indices and slice wrong substrings.
   - **Surrogate-pair `wholeWord` check (`minor GAP`)**: lines 47-48 pass single UTF-16 code units `text[idx - 1]` / `text[end]` into `isWordChar()` instead of full Unicode code points (`codePointAt`), breaking word boundaries adjacent to non-BMP characters (e.g. emoji, mathematical alphanumerics, CJK Ext B).
   - **Greedy non-overlapping scan (`NOTE`)**: line 54 advances `from = end`, skipping overlapping matches within a single term (e.g. `'aa'` in `'aaa'`).
   - **XSS / RegExp injection safety (`OK`)**: uses `indexOf` and plain `{ text, matched }[]` objects with zero `RegExp` or HTML strings.
2. **`packages/core/src/machines/hsts-header.ts`**:
   - **Non-quote-aware semicolon split (`GAP`)**: line 29 splits on raw `;`, so a quoted extension value like `max-age=31536000; ext="a;includeSubDomains"` falsely enables `includeSubDomains`.
   - **Unvalidated unknown directive names / bare tokens (`GAP`)**: lines 31-50 silently drop unknown directives without validating RFC 9110 `tchar+` directive tokens, so malformed bare tokens like `max-age=31536000; bad token` parse as valid.
   - **HTAB rejection (`minor NOTE`)**: line 18 (`/[\x00-\x1f\x7f]/`) rejects HTAB (`\x09`), which is stricter than RFC 9110 §5.5 (`HTAB` is allowed OWS inside HTTP header field values).
   - **Duplicate directives, `max-age` bounds, flag payloads, preload threshold (`OK`)**: properly rejects duplicates (line 33), non-safe/non-digit `max-age` (lines 41-42), `includeSubDomains=`/`preload=` payloads (lines 45-49), and enforces `>= 31_536_000` (line 54).
