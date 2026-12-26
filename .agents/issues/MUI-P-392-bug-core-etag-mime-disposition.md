# MUI-P-392 — Fix upstream ETag, MIME & Content-Disposition edge cases in `@monok-ui/core`

- **Type:** bug
- **Status:** closed
- **Owner:** parent
- **Commit:** pending-commit

## Summary
Resolved all upstream edge cases surfaced by Helium Wave 55 (`MUI-H-174`):
1. `etag.ts`: quote-aware comma splitting for `If-None-Match` (`"a,b", "c"`), `> 0xFF` code-point rejection, runtime `typeof === 'string'` guards, and validating `currentETag` before matching `*`.
2. `mime-type.ts`: added `text/ecmascript` / `application/ecmascript`, rejected control chars in `charset`, and stripped `;...` parameters in `matchesMimePattern` (`image/*; q=0.8`).
3. `http-header.ts`: anchored `filename*=` / `filename=` with `(?:^|;)\s*` so `x-filename="evil.txt"` cannot spoof.
