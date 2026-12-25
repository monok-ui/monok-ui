# MUI-P-149: Pure Zero-DOM `time-field` & `callout` (`@monok-ui/core` -> 70 Named Subpaths)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add zero-DOM ES2022 `time-field.ts` (`createTimeFieldMachine`: segmented `hour`/`minute`/`second` with RTL Arrow navigation, Up/Down spin wrap, direct digit entry) and `callout.ts` (`getCalloutSemantics` mapping tone -> ARIA `role` + `aria-live`), reaching **70 named core subpaths / 71 exports**.
