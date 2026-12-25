# MUI-H-061: `@monok-ui/wc` 40 -> 42 Light DOM Elements (`callout` & `time-field`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-callout>` (`packages/wc/src/callout.ts`, `callout-register.ts`) and `<mk-wc-time-field>` (`packages/wc/src/time-field.ts`, `time-field-register.ts`), exported both in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added unit tests in `packages/wc/src/wc.test.ts`.

## Key Behaviors
- `<mk-wc-callout>`: maps `tone` (`neutral|info|success|warning|danger`) to `role="status"|"alert"` and `aria-live="polite"|"assertive"`, preserves hand-authored `role`, handles `[data-part="close"]` via cancelable `mk-close` without deleting host nodes (`hidden` toggle + `show()`), guards disconnected `attributeChangedCallback`.
- `<mk-wc-time-field>`: enhances `[data-part="segment"][data-segment="hour|minute|second"]` with RTL-mirrored `ArrowLeft`/`ArrowRight`, `ArrowUp`/`ArrowDown` wrap, `Home`/`End`, two-digit entry, `include-seconds` toggle clamping hidden `second` to `hour`, strict malformed `value` ignore (never resets to `09:00`), `mk-change` CustomEvent, and disconnected `attributeChangedCallback` guard.
