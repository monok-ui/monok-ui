# MUI-H-177: Mini-Program Wave 56 (`csp-policy`, `range-header`, & 146 Easycom SFCs)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave56
- **Created:** 2026-12-26

## Scope
Add 2 zero-DOM ES2022 modules (`61 -> 63` non-test `src/*.ts` modules incl. `index.ts`; `62` excl. `index.ts`) and 4 easycom Vue 3 SFCs (`142 -> 146` SFCs) to `packages/mp/` with zero `window`/`document`/`HTMLElement` globals and zero `@monok-ui/core` runtime imports:
- `packages/mp/src/csp-policy.ts` (`parseMpCspPolicy`, `auditMpCspPolicy`): W3C CSP Level 3 directive parser & security auditor with CRLF/NUL/DEL rejection, first-wins duplicate handling, and `'unsafe-inline'`, `'unsafe-eval'`, wildcard `*`, `data:` script flags.
- `packages/mp/src/range-header.ts` (`parseMpByteRangeHeader`): RFC 9110 §14.1.2 HTTP `Range: bytes=...` single-range parser supporting explicit, open-ended, and suffix ranges while rejecting non-bytes units, inverted intervals, overflow/non-safe integers, `start >= totalLength`, and empty `bytes=-`.
- Export both in `packages/mp/src/index.ts` and `packages/mp/package.json`.
- Add 4 easycom SFCs under `packages/mp/sfc/`: `mk-csp-audit-badge.vue`, `mk-range-header-badge.vue`, `mk-csp-status-card.vue`, `mk-deploy-progress-card.vue`.
- Add unit tests in `packages/mp/src/mp.test.ts` and update `packages/mp/README.md`.
