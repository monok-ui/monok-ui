# MUI-P-144: Guard `floating-bubble.ts` Against `NaN` & `file-upload.ts` Against `NaN` Size / Duplicate IDs

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
- Guard `clampBubblePoint` in `floating-bubble.ts` against non-finite `x`/`y`/`gap`/`width`/`height`/`bubbleSize`.
- In `file-upload.ts`, reject non-finite or negative `file.size` (`reason: 'size'`) instead of letting `NaN > maxSizeBytes === false` bypass limits, and skip duplicate `file.id` entries.
