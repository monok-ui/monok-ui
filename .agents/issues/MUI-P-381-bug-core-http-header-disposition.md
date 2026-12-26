# MUI-P-381 — Fix `parseContentDispositionFilename` empty `filename*=` fallback & decoded CRLF/null in `@monok-ui/core`

- **Type:** bug
- **Status:** closed
- **Owner:** parent
- **Commit:** pending-commit

## Summary
Addressed both upstream gaps reported by Helium Wave 54 (`MUI-H-168`) in `packages/core/src/machines/http-header.ts`:
1. Match `filename*=UTF-8''` with `*` instead of `+` so empty `filename*=UTF-8''; filename="fallback.pdf"` returns `null` instead of falling back to `filename=`.
2. Re-validate decoded `filename*` values with `isValidHttpHeaderValue` (blocking decoded CRLF / NUL control characters such as `%0d%0a`).
3. Add regression tests to `packages/conformance/src/goal-w70-button-group-http-header.test.ts`.
