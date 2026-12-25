# MUI-P-101: Align `packages/tokens/src/contrast.ts` sRGB Threshold to WCAG 2.1 (`0.04045`)

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Aligned `channelLuminance()` in `packages/tokens/src/contrast.ts` from the legacy sRGB threshold `0.03928` to the WCAG 2.1 standard `0.04045` matching `scripts/verify-token-contrast.ts` (caught by Helium `MUI-H-035`).
