# MUI-P-420: Fix Unicode case-fold/surrogate bugs in `highlight-match.ts`, quote-aware parsing in `hsts-header.ts`, and duplicate-`q` handling in `content-encoding.ts`

- **Type:** bug
- **Status:** closed
- **Owner:** Parent
- **Commit:** pending-commit

## Fixes
- `packages/core/src/machines/highlight-match.ts`: map folded UTF-16 offsets back to original `text` indices (fixes `'İ'` U+0130 offset drift) and inspect full Unicode code points for `wholeWord` boundaries.
- `packages/core/src/machines/hsts-header.ts`: quote-aware `;` splitting (`ext="a;includeSubDomains"` cannot spoof `includeSubDomains`), strict HTTP token validation on directive names (rejects malformed bare tokens), and allow RFC 9110 §5.5 HTAB (`\x09`).
- `packages/core/src/machines/content-encoding.ts`: reject duplicate `q=` parameters and avoid falling back to `'identity'` when a non-empty header yields zero valid ranges.
