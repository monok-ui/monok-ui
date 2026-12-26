# MUI-P-319: Core 124 → 126 — `duration-format` & `safe-redirect` Zero-DOM Subpaths

- **Status:** closed
- **Type:** fr
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Add zero-DOM ES2022 `duration-format.ts` (`formatDurationMs` with `maxUnits`, `compact`, finite guard, exact ms label helper) and `safe-redirect.ts` (`isSafeRelativeRedirectPath`, `resolveSafeRedirect` blocking `//`, `/\`, control chars, and cross-origin URL smuggling).
