# MUI-P-129: Pure Zero-DOM `async-validator` (`@monok-ui/core`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add zero-DOM ES2022 `packages/core/src/machines/async-validator.ts` (**64 named core subpaths / 65 exports**) providing debounced async field validation with `AbortController` cancellation, monotonic sequence stale-response protection, `AbortError` suppression, and clean disposal.
