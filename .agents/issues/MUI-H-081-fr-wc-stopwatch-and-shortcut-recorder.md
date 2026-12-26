# MUI-H-081: `@monok-ui/wc` 48 -> 50 Light DOM Milestone (`stopwatch` & `shortcut-recorder`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-stopwatch>` (`packages/wc/src/stopwatch.ts`, `stopwatch-register.ts`) and `<mk-wc-shortcut-recorder>` (`packages/wc/src/shortcut-recorder.ts`, `shortcut-recorder-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added unit tests in `packages/wc/src/wc.test.ts`.

## Key Behaviors
- `<mk-wc-stopwatch>`: non-destructive enhancer for `[data-part="display"]`, `[data-part="toggle"]`, `[data-part="lap"]`, `[data-part="reset"]`, and `[data-part="laps"]`; exposes `start()`, `pause()`, `toggle()`, `lap()`, `reset()`, and `elapsedMs`; formats `MM:SS.cc`; emits `mk-lap` `{ index, totalMs, deltaMs }` and `mk-change`; clears interval on `disconnectedCallback`; guards disconnected `attributeChangedCallback`; appends/removes only `[data-mk-generated="true"]` lap nodes.
- `<mk-wc-shortcut-recorder>`: non-destructive enhancer for `[data-part="trigger"]` and `[data-part="conflict"]`; supports `binding`, `reserved` (comma-separated), `platform="mac|other"`, `disabled`, `placeholder`, `label`; IME-safe (`isComposing || keyCode === 229`); ignores bare modifiers; cancels on bare `Escape`; clears on bare `Backspace`/`Delete`; detects reserved conflicts with `Mod` expansion (`mk-conflict`); emits `mk-change` `{ binding, displayLabel }`; guards disconnected `attributeChangedCallback`.
