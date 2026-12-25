# MUI-P-093: Reuse `@monok-ui/dom` `copyTextToClipboard` in React `CopyButton`

- **Type**: `chore`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Replaced inline `navigator.clipboard.writeText` call in `packages/react/src/wave4.tsx` `CopyButton` with shared SSR-safe `copyTextToClipboard` from `@monok-ui/dom` (adds non-throwing `execCommand('copy')` fallback for restricted WebViews and non-HTTPS previews).
