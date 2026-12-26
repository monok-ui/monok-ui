# MUI-P-403: Add `@monok-ui/core/highlight-match` and `@monok-ui/core/hsts-header` (155 -> 157)

- **Type:** fr
- **Status:** closed
- **Owner:** Parent
- **Commit:** pending-commit

## Inspiration / Standards
- Ark UI v5 / Zag.js / Mantine `Highlight` primitive (zero-HTML range merging, XSS-free text segment array)
- RFC 6797 `Strict-Transport-Security` (HSTS) response header parser & preload eligibility checker

## Plan
- Add `packages/core/src/machines/highlight-match.ts` (`splitHighlightSegments`, `HighlightSegment`, `HighlightOptions`).
- Add `packages/core/src/machines/hsts-header.ts` (`parseHstsHeader`, `isHstsPreloadEligible`, `HstsPolicy`).
- Export from `packages/core/src/index.ts` and `packages/core/package.json`.
