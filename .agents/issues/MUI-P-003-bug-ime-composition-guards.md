# MUI-P-003: Guard keyboard submit/select/dismiss against IME composition misfires

- **Type**: bug
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Per Base UI's IME benchmark, pressing `Enter`, `Escape`, or arrow keys during active CJK IME composition (`event.isComposing || event.keyCode === 229`) triggers premature form submission, command execution, option selection, or overlay dismissal.

## Plan / Scope

- Add `isImeComposing(event)` helper in `packages/dom/src/normalize.ts`.
- Guard keyboard handlers in React (`CommandPalette`, `PromptComposer`, `Select`, `Input`, `PinInput`, `Accordion`, `Tabs`, `Switch`, `Checkbox`) and Vue (`MkPromptComposer`, `MkSwitch`, `MkCheckbox`, `MkInput`, `MkPinInput`, `MkTabs`, `MkAccordion`).
- Add regression tests simulating `isComposing: true` and `keyCode: 229` events.

## Verification

- `pnpm --filter @monok-ui/conformance run test`
