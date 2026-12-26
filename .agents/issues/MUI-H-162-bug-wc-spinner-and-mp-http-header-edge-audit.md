# MUI-H-162: Edge Audit for `<mk-wc-spinner>` & `packages/mp/src/http-header.ts`

- **Status:** closed
- **Commit:** pending-commit
- **Type:** bug
- **Owner:** helium-wave53
- **Created:** 2026-12-26

## Scope
Verify edge cases:
- `<mk-wc-spinner>` cancels pending timers immediately on `disconnectedCallback`, `loading` toggle off, and `delay-ms` change.
- `packages/mp/src/http-header.ts` rejects `%ZZ` malformed percent-encoding in `filename*=UTF-8''` and `no-store` even when `max-age` precedes it.
