# MUI-P-299 — Core Subpaths 116 → 118: UrlQuery & RetryBackoff

- **Status**: closed
- **Type**: fr
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Added zero-DOM ES2022 `url-query.ts` (deterministic parse/merge/stringify blocking `__proto__`, `constructor`, `prototype`) and `retry-backoff.ts` (capped exponential backoff with injectable jitter ratio).