# Agent Note: One Browser Layer and One Acceptance Suite for Every Platform

Status: implemented

## Problem

The platforms shared state machines but not browser behavior. Each one wrote its own keyboard handling, positioning and closing, or left it out. All unit tests passed while Select could not be closed by a click outside, and most components were missing on Angular and React Native.

## Decision

- `@monok-ui/dom` owns browser behavior. `controls.ts` and `form-controls.ts` turn a snapshot into attributes and handlers per part, `floating.ts` positions popups, and `overlay-manager.ts` handles Escape, outside presses, focus and scroll lock.
- React, Vue and Angular code only renders parts. Angular uses `bindings.ts`, because it works on real elements.
- React Native renders on its own and uses the machines, `computeFloatingPosition` and the toast queue from `@monok-ui/core`.
- One acceptance suite in `packages/conformance/browser` runs against the built packages of each platform.
- Angular code is compiled with `ngc` in partial mode. An Angular build cannot use plain `tsc` output.

These packages are tools. A work may leave them out, see [independent styles and feature components](./2027-01-02-independent-styles-and-feature-components.md).

## Alternatives considered

- **Freeze all platforms except React.** Rejected by the project owner: supporting every platform is the goal of the project.
- **Keep behavior in each platform and test each one separately.** Rejected: that is how the platforms drifted apart.

## Consequences

- A fix in `dom` reaches React, Vue and Angular at once.
- A component counts as ready on a platform only when the suite passes there. Until the redesign the suite runs in CI only, see [KNOWN_ISSUES.md](../../../../docs/KNOWN_ISSUES.md).
- The web platforms run in Chromium, Firefox and WebKit. WebKit showed that Safari does not focus a clicked button, so `overlay-manager.ts` remembers the last pressed control and returns the focus to it.
- React Native runs in Chromium through `react-native-web`, which only stands in for a device. `packages/conformance/android` and `packages/conformance/ios` build the app in `packages/conformance/native-app` and drive it on an emulator or simulator. Both are run by hand.
