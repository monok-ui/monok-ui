# MUI-H-121: `@monok-ui/wc` 64 -> 66 Light DOM Web Components (`file-size` & `shortcut-chord`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-file-size>` (`packages/wc/src/file-size.ts`, `file-size-register.ts`) and `<mk-wc-shortcut-chord>` (`packages/wc/src/shortcut-chord.ts`, `shortcut-chord-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added 8 unit tests in `packages/wc/src/wc.test.ts` (155 total).

## Key Behaviors
- `<mk-wc-file-size>`: formats `bytes` with `standard="iec|si"` (default `iec`) and `decimals` (default `1`, clamped `0..6`) using tabular numerals (`fontVariantNumeric: 'tabular-nums'`), unit-boundary promotion, finite/non-negative guards, non-destructive preservation of host children when `bytes` is missing/invalid, and disconnected `attributeChangedCallback` guard.
- `<mk-wc-shortcut-chord>`: formats `chord` (e.g., `Mod+Shift+K`) for `platform="mac|other"` (`⇧⌘K` vs `Ctrl+Shift+K`) non-destructively inside `[data-part="label"]` or empty host fallback, preserves host children when chord is empty/invalid, and guards disconnected `attributeChangedCallback`.
