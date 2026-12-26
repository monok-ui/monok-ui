# MUI-H-082: `@monok-ui/mp` 25 -> 27 Zero-DOM Modules & 70 -> 74 Easycom SFCs

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added zero-DOM ES2022 modules `packages/mp/src/stopwatch.ts` (`createMpStopwatchModel`, `formatMpStopwatchMs`) and `packages/mp/src/shortcut-recorder.ts` (`createMpShortcutRecorderModel`, `normalizeMpShortcutBinding`, `formatMpShortcutBinding`), exported both via `packages/mp/src/index.ts` and `packages/mp/package.json` (`./stopwatch`, `./shortcut-recorder`), extended `packages/mp/src/mp.test.ts`, and added 4 Vue 3 easycom SFCs under `packages/mp/sfc/`: `mk-stopwatch.vue`, `mk-shortcut-recorder.vue`, `mk-webhook-delivery-row.vue`, and `mk-env-var-row.vue` (zero Vue reserved prop collisions).

## Key Behaviors
- `stopwatch.ts`: deterministic `step(deltaMs)` progression with zero internal `setInterval`, `MM:SS.cc` formatting, finite/non-negative guards, lap deltas, `maxLaps`, and safe `reset()` — zero DOM globals.
- `shortcut-recorder.ts`: IME-safe (`isComposing || keyCode === 229`), bare-modifier ignore, bare `Escape` cancel, bare `Backspace`/`Delete` clear, platform-aware `Mod` conflict expansion — zero DOM globals.
