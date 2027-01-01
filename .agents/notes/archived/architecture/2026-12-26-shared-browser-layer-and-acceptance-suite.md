# Agent Note: One Browser Layer and One Acceptance Suite for Every Platform

Status: archived — `dom` still owns browser behavior and one suite still tests all platforms. The packages it names were replaced by [independent styles](../../implemented/architecture/2027-01-02-independent-styles-and-feature-components.md)

## Problem

The adapters shared state machines but not browser behavior. Each one wrote its own keyboard handling, positioning and dismissal, or left it out. All unit tests passed while Select could not be closed by a click outside, and most components were missing on Angular, React Native and uni-app.

## Decision

- `@monok-ui/dom` owns browser behavior: `controls.ts` and `form-controls.ts` turn a snapshot into attributes and handlers per part, `floating.ts` positions popups, `overlay-manager.ts` handles Escape, outside presses, focus and scroll lock.
- Web adapters only render parts. Web Components and Angular use `bindings.ts`, because they own real elements.
- React Native and uni-app keep their own rendering, and use the same machines, `computeFloatingPosition`, toast queue and messages from `@monok-ui/core`.
- One acceptance suite in `packages/conformance/browser` runs against the built packages of each platform.
- The Angular package is compiled with `ngc` in partial mode. Plain `tsc` output cannot be used by an Angular build.

## Alternatives considered

- **Freeze all platforms except React.** Rejected by the project owner: supporting every platform is the goal of the project.
- **Keep behavior in each adapter and test each one separately.** That is how the platforms drifted apart.
- **Add Select, Combobox and other list components to `@monok-ui/wc`.** They would create and remove nodes inside markup another framework owns. The original scope note excludes them.

## Consequences

- A fix in `dom` reaches React, Vue, Angular and Web Components at once.
- A component counts as ready on a platform only when the acceptance suite passes there.
- The web platforms run in Chromium, Firefox and WebKit. WebKit showed that Safari does not focus a clicked button, so `overlay-manager.ts` remembers the last pressed control to return focus to it.
- `packages/conformance/android` builds a release app and drives it on an emulator. It is run by hand, not in CI. It showed that Android ignores `accessibilityViewIsModal` and that React Native's text field ignores `aria-label`.
- `packages/conformance/ios` does the same on an iPhone simulator with XCUITest, also by hand. Both build the app in `packages/conformance/native-app`. React Native 0.79 needs its `fmt` pod compiled as C++17 to build with Xcode 26, which `ios/build.sh` takes care of.
- WeChat DevTools and physical phones are not covered yet.
