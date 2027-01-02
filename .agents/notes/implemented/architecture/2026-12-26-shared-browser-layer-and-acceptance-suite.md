# Agent Note: One Browser Layer and Acceptance Per Work

Status: implemented

## Problem

The platforms shared state machines, but without shared browser helpers each platform writes its own keyboard handling, positioning and closing, or leaves it out. Without acceptance runs in a real browser, passing unit tests still hid faults such as Select not closing on an outside press.

## Decision

- `@monok-ui/dom` owns shared browser behavior for works that use it: `controls.ts` and `form-controls.ts` turn a snapshot into attributes and handlers per part, `floating.ts` positions popups, and `overlay-manager.ts` handles Escape, outside presses, focus and scroll lock for every work.
- `@monok-ui/adapters` bridges `@monok-ui/core` machines and `@monok-ui/dom` helpers to React, Vue, Angular and React Native for works that ship on those platforms. Angular code that uses it compiles with `ngc` in partial mode.
- Acceptance runs per work under `packages/conformance/browser/works/<name>/`. Each work brings a harness for every platform it ships (`react`, `vue`, `angular`, `react-native`) and its own Playwright spec; `playwright.config.ts` discovers those folders. `styles-coexist` checks two styles side by side.
- There is no cross-platform style suite right now because Liquid Glass and Cozy Island are React only. The `dom` connectors and `@monok-ui/adapters` stay available for the next work on Vue, Angular or React Native.

## Alternatives considered

- **Freeze platforms other than React.** Rejected by the project owner: supporting every platform is the goal of the project. Works still reach them once their look is approved and ported.
- **Keep the old cross-platform acceptance harness pointed at a style.** Rejected together with that style: works have different props and structures, so per-work suites do not pretend one component shape fits every style.
- **Keep behavior in each platform and test each one separately.** Rejected: that is how platforms drift apart when works use `@monok-ui/dom`.

## Consequences

- A fix in `dom` reaches every work and connector that uses it.
- A component counts as ready on a platform only when that work's suite passes there. Until the redesign browser tests are skipped locally, see [KNOWN_ISSUES.md](../../../../docs/KNOWN_ISSUES.md).
- Per-work React Native browser tests run in Chromium through `react-native-web`, which only stands in for a device. Nothing runs on emulators or simulators in `packages/conformance` until a React Native style or harness is added back.
