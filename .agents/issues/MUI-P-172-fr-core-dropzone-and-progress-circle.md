# MUI-P-172: Core machines DropZone & ProgressCircle

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Add zero-DOM `drop-zone.ts` (nested `dragDepth` counter, MIME/extension accept, finite file size guard, `multiple` cap) and `progress-circle.ts` (scalar non-chart SVG ring geometry + WAI-ARIA `role="progressbar"`). `@monok-ui/core` reaches **77 named subpaths / 78 exports**.
