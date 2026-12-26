# MUI-H-189: Add `@monok-ui/mp` `highlight-match`, `hsts-header`, & 4 Easycom SFCs (`65 -> 67` Modules, `150 -> 154` SFCs)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave58
- **Created:** 2026-12-26

## Summary
- Added pure zero-DOM ES2022 `packages/mp/src/highlight-match.ts`:
  - XSS-safe `{ text, matched }[]` segment splitter with deterministic interval merging and zero `RegExp` injection.
  - Code-point-accurate case-folding offset map (prevents drift on expanding Unicode lowercase chars like `'İ'` → `'i\u0307'`) and surrogate-pair-safe `wholeWord` boundaries.
- Added pure zero-DOM ES2022 `packages/mp/src/hsts-header.ts`:
  - Strict RFC 6797 `Strict-Transport-Security` parser & preload eligibility checker (`max-age >= 31536000`, `includeSubDomains`, `preload`).
  - Rejects CRLF/NUL/DEL/C0 controls (allows HTAB per RFC 9110 §5.5), duplicate directives, invalid directive name tokens, malformed/overflowing `max-age`, and valueless-flag payloads; uses quote-aware `;` splitting.
- Exported both in `packages/mp/src/index.ts` and `packages/mp/package.json` (`67` non-test `src/*.ts` files incl. `index.ts` / `66` excl. `index.ts`).
- Added 4 easycom Vue 3 SFC templates (`150 -> 154` SFCs):
  - `packages/mp/sfc/mk-highlight-text.vue`
  - `packages/mp/sfc/mk-hsts-status-badge.vue`
  - `packages/mp/sfc/mk-search-snippet-card.vue`
  - `packages/mp/sfc/mk-payload-encoding-pill.vue`
- Zero DOM globals and zero `@monok-ui/core` runtime imports verified across `packages/mp/src/*.ts` (excl. tests).
- Added tests in `packages/mp/src/mp.test.ts` (**173 passed / 173**).
