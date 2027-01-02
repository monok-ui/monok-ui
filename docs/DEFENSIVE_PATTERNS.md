# Defensive Patterns

Mistakes that were made here once, and the design values behind the components. Read it before you change state machines, controlled props, overlays, forms or native code. Keep an entry only while it applies to code that exists or is likely to be written again.

## 1. State machines

- **Derive controlled values while rendering.** An effect that copies `props.checked` into state is always one frame late.
- **Replace props, do not merge them.** `{ ...previous, ...next }` keeps a removed `disabled` or `loading` forever. Use `replaceProps` for a full set and `patchProps` for a part.
- **Commit before callbacks.** Compute, commit, notify, then call `onValueChange`. Otherwise a callback that sends an event is overwritten.
- **Number every async action.** A late promise or timer must not touch a newer one. Use `opSeq` and named timers.
- **Build machines with `createStoreMachine`.** A machine without `deriveSnapshot`, `replaceProps` and `revive` breaks `useMachine` in React StrictMode.
- **Never return a new array from `projectSnapshot`.** The kernel compares items by identity, so a fresh list on every read makes React render forever. Cache it by key. Helpers such as `buildPageTokens` count too.
- **Check `Number.isFinite`.** `Math.min` and `Math.max` pass `NaN` on, and `NaN > limit` is false, so a file with an unknown size slips through a size limit. Guard sizes, steps, delays and coordinates.
- **Do not act on hidden parts.** If a prop removes a segment or option while it is active, the reducer has to move on as well, not only the view.
- **Skip disabled items from the target, in both directions.** Searching from the current item lands on the wrong one in a grid.
- **Say nothing when nothing changed.** Compare before you call `onChange`, and ignore input that cannot be parsed.
- **Check dates by writing them back.** `new Date('2026-02-31')` becomes March 3.
- **Round to the precision of the step.** `0.1 + 0.2` shows up in number fields. Turn `-0` into `0`.

## 2. Overlays

- **Closing can be interrupted.** Key every transition by `transitionId`, so an old `transitionend` cannot remove a dialog that was opened again.
- **One `OverlayManager` per document.** No own Escape listeners and no own `body.style.overflow`.
- **Keep the first opener.** Registering an open layer again must not replace the element that gets the focus back.
- **Return focus to the pressed control.** Safari does not focus a clicked button.
- **Popups leave their parents.** A portal has to carry the theme class and the mode of the place it was opened from.

## 3. Keyboard, input and screen readers

- **Input methods use Enter and Escape too.** Call `isImeComposing` from `@monok-ui/dom` before you handle these keys, also in overlays and shortcuts.
- **Move the real focus.** Arrow keys that only change `focusedValue` leave the screen reader behind. Do not move focus on mount.
- **Chain handlers.** Spreading part props after your own `onKeyDown` replaces it.
- **Codes from a text message arrive in `onChange`.** Safari fills a PIN field that way, not by paste. Accept `123-456`, start at the focused cell, and call `onComplete` once.
- **No `role="spinbutton"` on phones.** VoiceOver on iOS handles it badly. Use a text field with `inputMode` and `aria-valuetext`.
- **Dragging needs another way.** WCAG 2.5.7 asks for buttons, such as move up and move down.
- **Shortcuts rest while someone types**, unless they use `Mod` or `Alt`, or are Escape. macOS sends no `keyup` while Command is held, so clear held keys on its release and on blur.
- **After a failed submit, move focus** to the first invalid field or to a summary that links to each one.

## 4. Styles

- **An app's own CSS is stronger than one class.** `.content button` beats it, and any rule outside a layer beats `@layer`. Use two classes for what must not change, and set inherited text properties on buttons.
- **`:not(a, b)` is weaker than `:not(a):not(b)`.** The list counts once.
- **Anchor names belong to the whole page.** Set `anchor-scope` on the root, or two copies move each other's highlight.
- **One sRGB threshold.** Use `0.04045` in every contrast function, not the older `0.03928`.
- **High contrast mode removes shadows and backgrounds.** Give states a border or a system color there, and turn `backdrop-filter` off.
- **Logical properties everywhere**, also in inline styles and in React Native (`marginStart`).
- **Phones need** `touch-action: manipulation`, no tap highlight, room for `env(safe-area-inset-bottom)`, and `dvh` instead of `vh`. Use `scrollbar-gutter: stable` where a scrollbar can appear.

## 5. Pointer and touch

- **A press is not a drag.** On a touch screen, wait for sideways movement or the release, or scrolling the page moves the slider. Give up on `pointercancel`.
- **A drag can lose its release.** Firefox sends `pointermove` with `buttons` 0 after the mouse left the window. End the drag there.
- **Focus from a press can show the keyboard ring.** Chrome does this after `focus()` in `pointerdown`. Mark the component as pressed until the next key or blur.
- **A scroll event comes a frame late.** When two views follow each other, ignore the event that only repeats the position you set, or a view that moves on every frame is pulled back.
- **Hidden text can make the page longer.** Text for screen readers is `position: absolute`. Without a positioned parent inside the scroll view it does not scroll along, and the page itself starts to scroll. Give its component `position: relative`.
- **Two thresholds stop flicker.** A header that sticks at 16px lets go at 8px.
- **Guard destructive clicks.** Ignore a second click within 250ms, and reset the question after 4s.

## 6. Frameworks

- **React**: `'use client'` at the top of client files. Read `matchMedia` after hydration. Updater functions run twice in StrictMode, so they must not log or call back.
- **Vue**: `@press` also sets `props.onPress`. Do not declare both. Pass async handlers as `:action`.
- **Angular**: `writeValue` updates the view without calling `onChange`, also while disabled. Create machines in `ngOnInit`. Only `ngc` checks templates, `tsc` does not.
- **Angular icons**: `@lucide/angular` is one file of 12.5 MB. Compiled in the browser it blocks a test page for five seconds, so test pages go through `packages/conformance/browser/angular-linker-plugin.mjs`. A production build drops unused icons by itself.
- **Ids** come from `useId()` or a counter on the document, never from `Math.random()`.

## 7. React Native

- **No React work per frame.** Drags run on `Animated` or Reanimated. Send only start, end and dismiss to the machine.
- **Fail loudly without the `Theme` host.** A sheet that silently does not appear is hard to find.
- **Android ignores `accessibilityViewIsModal`**, and the text field ignores `aria-label`.
- **Tests replace the primitives** with `setRnPrimitives(...)` from `@monok-ui/adapters/react-native`. Set them back to `null`.

## 8. Swift and Kotlin

- **Only data crosses the bridge.** Children stay in the tree of the platform. One copy of `MonokNativeCore` per app.
- **Claim `presentationId` before you switch threads.** Otherwise a quick dismiss misses the sheet, and it appears later. Check it again in every callback, and dismiss on the UI thread.
- **Report a blocked Back key.** With `allowInteractiveDismiss = false`, JavaScript still has to learn that the user tried.
- **iOS**: set `presentationController.delegate` before `present()`. Read numbers from JavaScript as `NSNumber`, because `as? Double` is `nil` for `120`. Turn on battery monitoring before you read the level.
- **Android**: colors are `#AARRGGBB`, CSS has `#RRGGBBAA`. Subtract the navigation bar from the keyboard inset. Use `TimePickerDialog` for times.
- **Formats follow the mode** of a date picker: date, time, or both.
- **Count holders by tag** for keep-awake and screen protection, so that one screen does not switch it off for another.
- **Restore the first value.** Save the brightness only when the override starts.
- **Privacy**: sensitive clipboard text stays on the device. Use `hasStrings` on iOS, because reading shows a prompt. Permission queries never ask. Never retry after a biometric lockout.
- **Links**: only `http` and `https`. Match `*.domain` with the dot, or `evil-domain.com` passes.
- **Low power and heat** reduce motion and blur, never function. Report "offline" after 1.5s and "online" at once.
- **Keep logic free of Android classes.** `android.jar` throws `Stub!` in JVM tests. Start the smoke test with `kotlin`, not `java`, so the standard library is found.
- **Swift 6 tests** cannot capture a local `var` in a `@Sendable` closure. Use a locked class.

## 9. Design values

Taken from a survey of other libraries in December 2026. They are starting points, not rules. A style can choose its own.

| What | Value | Source |
| --- | --- | --- |
| Swipe a toast away | 48px, or faster than 0.11px per ms | Sonner |
| Toasts pause | on hover, on focus and while the page is hidden. Alt+T moves focus to them | Sonner, WCAG 2.2.1 |
| Repeated toasts | count up in one toast instead of filling the stack | Sonner |
| Sheet with snap points | a fast swipe moves one point at most, and can close | Vaul |
| Tooltip | opens after 300ms, closes after 120ms | `core/tooltip` |
| Long press | cancelled when the finger drifts | React Aria |
| Touch target | 44px | WCAG, Apple |
| Navigation by width | bar below 600px, rail from 600px, sidebar from 1024px | Material 3 |
| Long breadcrumbs | keep the first and the last items, collapse the middle | React Aria |
| Text being streamed | join small chunks before rendering, show all at once with reduced motion | AI chat apps |

Libraries worth a look for a new design: Base UI and React Aria for behavior, Vaul and Sonner for motion, Vant and TDesign Mobile for phone components, NumberFlow for numbers.
