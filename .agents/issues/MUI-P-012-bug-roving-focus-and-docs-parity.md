# MUI-P-012: Sync real DOM roving focus in React Tabs/Accordion/SegmentedControl and update docs

- **Type**: bug
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

1. React `Tabs`, `Accordion`, and `SegmentedControl` update `snapshot.focusedValue` in Core on Arrow/Home/End navigation, but do not move real DOM `.focus()` to the target trigger button, causing keyboard focus to stay stuck on the previous element.
2. `SegmentedControl` does not yet map `Home` / `End` keys to `NAVIGATE` `first`/`last`.
3. `docs/COMPONENT_CATALOG.md`, `docs/NATIVE_ARCHITECTURE.md`, and `README.md` need live counts and macOS Tahoe `Swift 6.3.3` / `Xcode 26.6` verification details.

## Plan / Scope

- Track trigger element refs and a keyboard-navigation guard (`keyboardNavRef`) in `packages/react/src/components.tsx` (`Tabs`), `packages/react/src/primitives.tsx` (`Accordion`), and `packages/react/src/saas.tsx` (`SegmentedControl`).
- Preserve connector `onKeyDown` handlers (no accidental override) and add `Home`/`End` navigation to `SegmentedControl`.
- Add `packages/conformance/src/goal-w3-roving-focus.test.ts`.
- Update `docs/COMPONENT_CATALOG.md`, `docs/NATIVE_ARCHITECTURE.md`, and `README.md`.

## Verification

- `@monok-ui/conformance` tests assert `document.activeElement` follows ArrowRight/ArrowDown/Home/End navigation without stealing focus on mount.
- Full `build`, `typecheck`, `test`, `website/smoke-check.mjs`, and `verify` gates pass.
