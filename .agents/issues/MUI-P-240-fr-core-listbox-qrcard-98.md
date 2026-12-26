# MUI-P-240 — Core Subpaths 96 → 98: Standalone Listbox & QR Verification Card

- **Status**: closed
- **Type**: fr
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Added zero-DOM ES2022 `createListboxMachine` (`listbox.ts`: single/multi, Shift range, Ctrl/Cmd+A, disabled-skipping arrows, typeahead, memoized projections) and `createQrCardMachine` (`qr-card.ts`: payload validation, expiry/refresh lifecycle, brightness-boost flag).
