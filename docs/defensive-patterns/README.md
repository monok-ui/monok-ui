# Defensive Patterns

Hard-won cross-platform invariants and failure modes for Monok UI. Read before modifying state kernels, overlays, forms, native bridges, or mini-program styling.

## 1. Core State Machines & Controlled Props

- **Never lag controlled props behind render via `useEffect`**: Derive effective controlled values during render (`props.checked ?? internalState`). Commit-phase effects may update callback refs or platform side effects, never the primary displayed value.
- **Never merge-patch full prop snapshots**: Using `{ ...prevProps, ...nextProps }` retains deleted props (`checked`, `disabled`, `loading`) forever. Separate `replaceProps(fullNext)` from `patchProps(partial)`.
- **Commit before callbacks**: Always compute → commit → notify subscribers before calling user callbacks (`onPress`, `onCheckedChange`, `onOpenChange`) so synchronous re-entrant events cannot be overwritten by an outer reducer return.
- **Guard every async timer & Promise**: Tag async operations with a monotonic sequence ID and cancel named timers on state re-entry and `destroy()`. A stale `done` timer must never reset a newer `loading` operation.

## 2. Overlays, Presence & Portal Context

- **Interruptible exit transitions**: `Presence` must allow `entering ↔ exiting` reversals keyed by `transitionId`. Never let an older `transitionend` or native animation completion callback unmount a newly reopened overlay.
- **Single per-document `OverlayManager`**: Never attach independent `window` Escape listeners or raw `document.body.style.overflow` saves per dialog instance. Use ref-counted scroll locks, top-of-stack Escape routing, focus traps, and background `inert`. Today the manager is a module variable in `@monok-ui/dom`; it is planned to move onto `document` under a `Symbol.for` key so separate package versions share one instance.
- **Portal design-scope inheritance**: Portals escape their DOM/View ancestry. Explicitly propagate active Design Pack scope (`data-mk-design`, `data-mk-mode`) and RN Context into portaled overlays.
- **Fail loudly when `MonokNativeProvider` is absent**: Do not silently no-op `mountPortal` so a `Sheet` disappears with zero feedback in dev mode.

## 3. Framework-Specific Pitfalls

- **Vue `onPress` + `@press` double fire**: Vue maps `@press` listeners to `props.onPress`. Never declare both an `onPress` prop and a `press` emit that both invoke the callback inside one handler.
- **Angular `ControlValueAccessor` directionality**: `writeValue()` is model → view and must NOT fire `onChange`, and must still update the visual state while `disabled` is true. Initialize machines in `ngOnInit` (not field initializers before `@Input` assignment).
- **Light DOM Web Components & Hydration (while `packages/wc` exists — paused)**: Without Shadow DOM, never move, delete, or rewrite framework-owned child DOM nodes inside `connectedCallback` (breaks Angular `NG0500` hydration and Svelte/Solid reactivity).
- **Deterministic SSR IDs**: Never call `Math.random()` to generate `aria-labelledby` / `id` attributes; use framework `useId()` or SSR-safe scoped counters.

## 4. React Native & Shared Native Bridges

- **Zero per-frame JS/React work on 120Hz gestures**: Never drive sheet drag offsets with React `setState` or Portal re-mounts on move events. Run continuous gesture physics on UI thread (Reanimated / `Animated`), emitting only discrete events (`DRAG_START`, `DISMISS`) to Core FSM.
- **Native dismissal vs controlled `open={true}`**: Distinguish `requestClose`, `willDismiss`, and `didDismiss` with a `presentationId`. When business logic may block dismissal, prevent OS interactive dismissal natively until JS approves.
- **No arbitrary children over JSON bridges**: Only data-driven native services (`Haptics`, `Alert/ActionSheet`, fixed `DatePicker`, `MediaPreview`) cross the shared `MonokNativeCore` Swift/Kotlin bridge. Arbitrary-children containers (`<Sheet><Form /></Sheet>`) stay in the platform's own rendering tree. (Works may now add their own prefixed Swift/Kotlin native views for React Native; see [independent styles and feature components](../../.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md).)
- **Single shared `MonokNativeCore` per app**: Visual works must never embed private copies of shared `MonokNativeCore` Swift/Kotlin system services (causes CocoaPods/Kotlin symbol collisions).
- **UIKit `presentationController.delegate` before `present()`**: On iOS, assigning `alert.presentationController?.delegate = self` inside the `present` completion closure drops immediate swipe-to-dismiss events; always attach it *before* calling `presenter.present(alert, animated: true)`.
- **CSS `#RRGGBBAA` vs Android `#AARRGGBB`**: `android.graphics.Color.parseColor` expects alpha-first `#AARRGGBB` whereas Web/iOS use `#RRGGBBAA`; explicitly rotate the alpha byte in Kotlin payload parsers.
- **Avoid deprecated `HapticFeedbackConstants.FLAG_IGNORE_GLOBAL_SETTING`**: Call `view.performHapticFeedback(constant)` directly so Android SDK 33+ compiles cleanly under `-Werror` and respects user accessibility settings.

## 5. uni-app & Mini-Program Constraints (while `packages/mp` and `packages/wc` exist — paused)

- **WeChat `<page-container>` limit**: WeChat Mini-Program allows at most **one** `<page-container>` per page. Route multiple sheets through a single page-level `OverlayHost`.
- **WXSS & bundle budget**: Never ship `@layer` or unsupported attribute combinators to WXSS; never blindly convert `px → rpx`; never unconditionally set `virtualHost: true` on measured/multi-root components; keep static layouts decoupled from 6× theme permutations to stay safely inside the 2 MB package cap.
- **Bundle sideEffects**: Always keep `["**/*.css", "**/*.wxss", "**/register.js", "**/register.mjs"]` in `sideEffects` so tree-shaking never strips stylesheets or WC registrations.

## 6. Hard-Won Wave 1–6 Gotchas

- **CJK IME composition guard**: Always short-circuit `Enter` / `Escape` / typeahead handlers with `isImeComposing(event)` (`event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229`).
- **Memoize array-of-objects inside `projectSnapshot`**: `kernel.ts` `shallowValueEqual` compares 1-level array elements by `Object.is`. Returning a freshly allocated `days` / `cells` array every call causes infinite `useLayoutEffect -> replaceProps -> notify` loops in React.
- **Audit Angular inline string templates manually**: Plain `tsc -p tsconfig.json` does not typecheck `@Component({ template: '...' })` bindings (e.g., `ratio` vs `percent`); pair every Angular component with a matching Core snapshot audit and runtime unit test.
- **Never override connector `onKeyDown` blindly**: When wrapping `toReactProps(parts.getTriggerProps(...))` for DOM roving `.focus()` sync, always capture and invoke the original `onKeyDown` / `onClick` handlers instead of overwriting them via JSX spread order.

## 7. Hard-Won Wave 10–21 Gotchas

- **Pure Kotlin helpers vs `android.jar` stubs**: On JVM unit runs against `android-36/android.jar`, Android framework methods like `android.graphics.Color.parseColor` throw `RuntimeException: Stub!`. Extract pure Kotlin logic (`toAndroidArgbHex`, `parseIsoTime`, `formatIsoTime`) so JDK 17 tests exercise real bytecode directly without an emulator.
- **Native `DatePicker` mode parity**: Never hardcode `yyyy-MM-dd` when supporting `.date`, `.time`, and `.datetime`. Use mode-aware formatters on iOS (`MonokDatePickerService.dateFormat(for:)`) and route `DatePickerMode.TIME` to `TimePickerDialog` on Android.
- **Brace-aware `@media (forced-colors: active)` stripping for WXSS**: Exclude Web-only `forced-colors` blocks cleanly when compiling Design Pack CSS into WeChat Mini-Program WXSS.
- **macOS `Meta` keyup drops**: Browsers on macOS omit `keyup` events for non-modifier keys released while `Command` (`Meta`) is held; clear non-modifier held keys in `createKeyStateTracker` on `Meta` release, `window.blur`, and `visibilitychange`.
- **SSR-hydration-safe `matchMedia` hooks**: Always initialize React/Vue `useMediaQuery` from a deterministic `defaultMatch` on both SSR and initial client render, subscribing only inside `useEffect` / `onMounted`.
- **SMS OTP `pin-input` paste & autofill**: Support `numericOnly` sanitization (`"Code: 123-456"` → `"123456"`), mid-code splice paste (`index`), and duplicate `onComplete` suppression; Safari `autocomplete="one-time-code"` fires `onChange`, not `onPaste`.
- **Automated Gate 6 & Gate 7 enforcement**: [`scripts/verify-manifest-hashes.ts`](../../scripts/verify-manifest-hashes.ts) guards every manifest `files[].source` & `sha256`; [`scripts/verify-adapter-invariants.ts`](../../scripts/verify-adapter-invariants.ts) enforces `'use client'`, `isImeComposing`, `cachedKey` projection memoization, and zero inline physical directional styles.

## 8. Hard-Won Wave 22–31 Gotchas

- **Helper calls hide array allocations in `projectSnapshot`**: `pagination.ts` (`buildPageTokens`) and `command.ts` (`filterItems`) allocated fresh arrays indirectly inside `project`, bypassing naive inline regex checks. Gate 7 now scans called helper bodies (`build*`, `filter*`, `compute*`, `derive*`) for array allocations when no `cachedKey` / `last*Key` guard is present.
- **Explicit `Number.isFinite` everywhere**: `Math.min(max, Math.max(min, NaN))` propagates `NaN`; `file.size > maxSizeBytes` evaluates `false` for `NaN`; unbounded `stepper` defaults (`min = -Infinity`) must fall back to `0` rather than `safeMin`. Always guard `raw`, `step`, `max`, `size`, and coordinates explicitly.
- **Single WCAG 2.1 sRGB threshold (`0.04045`)**: Keep both `@monok-ui/tokens/contrast.ts` and `@monok-ui/core/color.ts` aligned to `0.04045` (not legacy `0.03928`).
- **Symmetric reordering around disabled items**: Never skip-splice forward without symmetric reverse movement (strands items behind a disabled item at index `0`). Keep disabled items non-draggable while allowing enabled items to move symmetrically across adjacent indices.
- **Custom Element method collisions**: On Light DOM Web Components, never define `remove(...)` — it shadows `HTMLElement.prototype.remove()`. Use domain-specific verbs such as `removeTag(...)`.
- **Native Share URL allowlist**: Validate share URLs strictly to `http`/`https` with non-empty host in both JS (`presentNativeShare`) and Swift/Kotlin (`MonokShareService`), blocking `javascript:`, `file:`, and `data:` schemes.
- **Brace-aware stripping for MP WXSS `@media` blocks**: Strip both `@media (forced-colors: active)` and `@media (prefers-contrast: more)` when generating WeChat Mini-Program WXSS.

## 9. Hard-Won Wave 32–35 Gotchas

- **Hidden active segment after prop toggle**: In `time-field.ts`, toggling `includeSeconds` from `true` → `false` while `activeSegment === 'second'` hid the segment in `projectSnapshot`, yet `KEY`/`STEP`/`SET_DIGIT` kept mutating hidden `state.second`. Always clamp `effectiveActive` inside `reduce` as well as `project`.
- **Malformed date/time inputs must never silently invent values**: `new Date('2026-02-31T00:00:00Z')` rolls over to `2026-03-03` in JS (`date-range.ts`), and `parseTimeString('bad')` returned `09:00` (`time-field.ts`). Verify exact `YYYY-MM-DD` round-trips and treat unparseable `SET_VALUE` payloads as no-ops without emitting `onValueChange`.
- **Empty delimiter regex splitting**: Filtering `delimiters.filter((d) => d.length > 0)` in `tag-input.ts` prevents `(?:,||\r?\n)+` from splitting words character by character.
- **No-op `commit` suppression & inverted slice guards**: Compare content equality before firing `onTargetChange` (`transfer.ts`), and clamp `startIndex`/`endIndex` so `startIndex > endIndex` never duplicates characters (`mentions.ts`).
- **Remaining `Math.max`/`Math.min` `NaN` propagation**: Guard `maxChars` (`avatar.ts`), `thresholdPx`/`maxPullPx`/`damping` (`pull-refresh.ts`), `openDelayMs`/`closeDelayMs` (`hover-card.ts`), `itemsBeforeCollapse`/`itemsAfterCollapse` (`breadcrumbs.ts`), and `minRatio`/`maxRatio`/`delta` (`splitter.ts`).
- **Native mobile privacy & anti-spoof defaults**: Default `localOnly: true` for sensitive clipboard writes (Android 13 `EXTRA_IS_SENSITIVE`, iOS silent `hasStrings`), never auto-retry biometric lockout errors (`MonokBiometricService`), and match `*.domain` with a literal leading dot in `MonokLinkingService` to block `evil-domain.com` suffix spoofs.
- **Manifest `behaviorContract` shape**: Schema v1 requires `{ "id": "@monok/...", "version": "1.0.0" }`, never a bare string.

## 10. Hard-Won Wave 36–40 Gotchas

- **Canonical `createStoreMachine` required by React/Vue adapters**: Standalone closure machines missing `getSnapshot()`, `deriveSnapshot()`, `replaceProps()`, `revive()`, and `isDestroyed()` break `useMachine` (`useSyncExternalStore` + StrictMode revival). Always author core contracts via `createStoreMachine`.
- **Swift 6 strict concurrency in tests**: Capturing a mutable local `var` inside a `@Sendable` closure triggers `#SendableClosureCaptures` warnings/errors in Swift 6; wrap test recorders in a locked `@unchecked Sendable` helper class.
- **`MonokNativeProvider` SSR wrapper markup**: `MonokNativeProvider` mounts empty overlay host `<View>` containers; when testing components returning `null` (e.g., `OfflineBanner` online), assert absence of `data-scope="..."` rather than `html === ''`.
- **`selectionMode: 'none'` sanitization**: Passing `defaultSelectedIds` without `selectionMode: 'single' | 'multiple'` intentionally sanitizes selection to `[]` in `grid-list.ts` — always configure `selectionMode` explicitly.
- **Power & thermal graded fallback**: Query `MonokDeviceStateService` (`ProcessInfo.isLowPowerModeEnabled`/`thermalState` on iOS; API 29 `PowerManager.isPowerSaveMode`/`currentThermalStatus` on Android) to throttle springs and disable optical blur under thermal or battery pressure without degrading functional semantics.

## 11. Wave 41–48 Hard-Won Gotchas (Native 21/21, Cycle Safety & Double-Click Guards)

- **Brightness baseline preservation (`MonokBrightnessService`)**: Save the user's original screen brightness *only* when transitioning from non-overridden → overridden. Repeated boosts (e.g. boarding pass → MFA QR) must keep the original baseline so `restore()` restores the true user setting (`BRIGHTNESS_OVERRIDE_NONE` on Android).
- **Cross-OS Swift 6 / JDK 17 `-Werror` compatibility (`MonokLocaleService`)**: Guard `locale.currency?.identifier` with `#available(macOS 13, iOS 16, *)` and fall back to `locale.currencyCode` for iOS 15+/macOS 12+ targets; in JVM tests avoid deprecated `Locale("ar", "SA")` and use `java.util.Locale.forLanguageTag("ar-SA")`.
- **Ref-counted tag leases for OS screen shields (`MonokScreenSecurityService`)**: Mirror `MonokKeepAwakeService` with tag-keyed `Set<String>` leases so closing an OTP modal never clears `FLAG_SECURE` while a payment or API-key screen remains active.
- **Zero-external-SDK app metadata (`MonokAppMetaService`)**: Reject Play Core `StoreReview` in `MonokNativeCore` to keep the native core dependency-free. Guard Android `PackageManager.getPackageInfo` with API 33 `PackageInfoFlags.of(0)`, `longVersionCode` with API 28 `Build.VERSION_CODES.P`, and `getInstallSourceInfo` with API 30 `Build.VERSION_CODES.R` to compile cleanly under `-Werror`.
- **Battery monitoring opt-in (`MonokBatteryService`)**: On iOS `UIDevice.current.isBatteryMonitoringEnabled` must be set to `true` before reading `batteryLevel` (otherwise `-1.0`); guard UIKit reads with `#if canImport(UIKit) && !os(watchOS)` so macOS `swift test` succeeds cleanly.
- **Cycle-safe memoized tree flattening (`json-tree.ts`)**: Track active ancestor objects via `WeakSet<object>` (delete on unwind so DAG/shared refs render normally while cycles become `[Circular]`), cap recursion depth, and cache `visibleNodes` keyed on `(data, maxDepth, expandedKey)` to prevent React 19 `useSyncExternalStore` update loops.
- **Double-click protection (`inline-confirm.ts`)**: Pair `armingGuardMs` (`250ms` default ignoring rapid accidental double-clicks) with `autoResetMs` (`4000ms`) so destructive inline actions stay both effortless and safe.
- **Centralized IME guard (Gate 7)**: Always import `isImeComposing` from `@monok-ui/dom` in React/Vue/Angular keyboard handlers rather than inlining `isComposing || keyCode === 229` checks.

## 12. Wave 52–55 Hard-Won Gotchas (Keyboard Insets, Read-Only Permissions & Hysteresis)

- **Android IME inset subtraction (`MonokKeyboardService`)**: Under API 30+ `WindowInsets.Type.ime()`, subtract `WindowInsets.Type.navigationBars().bottom` and clamp `>= 0` so gesture navigation bars are never double-counted; keep `animationDurationMs` clamped to `0..1000` across Swift, Kotlin, and TypeScript.
- **Lazy mini-program listener attachment (`mp-weixin`)**: Attach `uni.onKeyboardHeightChange(...)` lazily inside `getKeyboardInsetSnapshot()` (guarded by a boolean flag + `try/catch`) to avoid module-import side effects during SSR or unit checks.
- **Read-only permission normalization (`MonokPermissionStatusService`)**: Keep status queries completely separate from OS permission prompts so zero unintended App Store / Play Store privacy flags or SDK dependencies (`react-native-permissions`) enter `MonokNativeCore`.
- **Sticky header hysteresis (`sticky-header.ts`)**: Use asymmetric thresholds (`enterPx > exitPx`, e.g., `16px / 8px`) so sub-pixel momentum scrolling around a single boundary never flickers header borders or shadows.
- **Memoized `BatchSelect` arrays (`batch-select.ts`)**: Cache projected `selectedIds` by joined key so `useSyncExternalStore` + `shallowValueEqual` never loop on unchanged selection sets.
- **Deterministic SSR IDs**: Replace any `Math.random()` DOM ID generation (fixed in `packages/angular/src/wave30.ts`) with monotonic counters or framework `useId()`.

## 13. Wave 61–65 Hard-Won Gotchas (CSV Injection, CWE-601 Redirects, SemVer 2.0.0 & Bridge Audits)

- **OWASP CSV Injection (`MonokCsvEscapeService` / `csv-safe.ts`)**: Never neutralize formulas by prefixing `\t` — modern spreadsheet parsers evaluate leading tab as a formula vector itself. Prefix literal `'` before ASCII `=`, `+`, `-`, `@`, `\t`, `\r`, `\n`, and full-width Unicode `＝`, `＋`, `－`, `＠`, then apply RFC 4180 double-quote escaping.
- **CWE-601 open-redirect safety (`safe-redirect.ts`)**: Reject protocol-relative `//evil.com`, backslash `/\evil.com`, and control chars (`/\t/evil.com`), and verify `new URL(raw, 'https://monok.invalid').origin === 'https://monok.invalid'`.
- **Advisory upload `accept` matching (`file-accept.ts`)**: Document clearly that MIME/extension checks are strictly UX affordances — server-side magic-byte inspection and random storage names remain mandatory.
- **SemVer 2.0.0 precedence (`MonokSemverService` / `semver-2.ts`)**: Normal releases outrank prereleases, numeric prerelease IDs compare numerically (`2 < 10`) and always sort lower than non-numeric IDs (`1 < alpha`), and `+build` metadata is ignored in precedence comparisons.
- **macOS Tahoe Kotlin JVM smoke runner**: Invoke `$(dirname "$KOTLINC")/kotlin` (instead of bare `java -cp ...`) so `kotlin-stdlib.jar` is always on the runtime classpath alongside `android-36/android.jar`.
- **Bridge import audits (`MUI-P-317`)**: Whenever adding a new `Monok*Service` module, verify top-level imports match usage in `MonokRnNativeModule.kt`, `utssdk/app-ios/index.uts`, and `utssdk/app-android/index.uts`.
- **React Native test helper name**: Use `setRnPrimitives(...)` (not `registerRnPrimitives`) from `@monok-ui/react-native` and restore `setRnPrimitives(null)` after SSR tests.
- **V8 `Date.parse('-5')` trap (`retry-after.ts`)**: Node/V8 parses `'-5'` as May 1, 2001 instead of `NaN`. Always reject `/^[+-]?\d+(?:\.\d+)?$/` before falling through from RFC 9110 `delta-seconds` to `Date.parse(...)`.

## 14. Wave 69–70 Hard-Won Gotchas (Segmented Scope, SemVer Build IDs & RFC 6901 Escapes)

- **Segmented button selector contract (`website/index.html`)**: Design Pack CSS targets `[data-mk-design="solid"] [data-scope="segmented"][data-part="item"]`, requiring `data-scope="segmented"` on every child `<button>` — omitting it reverts toggles to native browser buttons inside a rounded groove.
- **SemVer 2.0.0 empty build identifiers (`MUI-P-356` / `MUI-P-362`)**: Checking only trailing `+` misses `1.2.3+build..1`, `1.2.3+build.`, and `1.2.3+.build`. Always reject `build.split('.').some((id) => id.length === 0)` across Core, Swift, Kotlin, WC, MP, RN, and UTS.
- **RFC 6901 strict `~` escapes (`json-pointer.ts`)**: Unescaped `~` or sequences other than `~0`/`~1` (e.g., `~2`, trailing `~`) must be rejected with `/~(?![01])/` before unescaping.
- **Design Pack vs Color Theme taxonomy (existing packs)**: `Sculpted Solid`'s `crisp`, `matte`, and `warm` share identical spacing, typography, elevation formulas, and motion curves — present them clearly as **color themes** under `Sculpted Solid`, distinct from structural Design Packs (`Sculpted Solid`, `Editorial`, `Liquid Glass`).

## 15. NumberField, `Accept-Language`, and UTS Bridge Deduplication (Waves 71–72)

- **Avoid `role="spinbutton"` for mobile numeric inputs**: Per React Aria findings, iOS VoiceOver mishandles increment/navigation gestures on `role="spinbutton"`. Use `role="textbox"` + `inputMode="decimal" | "numeric"` alongside `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, and `aria-valuetext`.
- **Eliminate IEEE-754 step drift**: Round stepped values to the decimal precision of `step` (`Math.round((value + Number.EPSILON) * factor) / factor`) and normalize `-0` to `0` via `Object.is`.
- **Evaluate `q=0` exclusions before `Accept-Language` wildcard fallback**: Reject explicitly excluded tags (`en;q=0`, `fr;q=0`) before applying `*`, and enforce exact 3-decimal `q` syntax (`0..1`) per RFC 9110 §12.5.4.
- **Check UTS bridge files for duplicate declarations after conflict/revert edits**: Verify unique import/export identifiers across `utssdk/{mp-weixin,web}/index.uts` (captured by `MUI-P-369`).

## 16. Design Packs Inside Each Other, and Light Behind Text (Nocturne)

- **An outer pack can win inside an inner one**: Both packs match a component in a nested scope, because each uses a descendant selector. The outer pack's `[data-variant]` and `:hover` rules are more specific than the inner pack's base rule, so its background shows through. Set the background and shadow again in the inner pack with selectors that are at least as specific, and load the inner pack's stylesheet last. Test by comparing computed styles with and without the outer scope.
- **`:not(a, b)` is less specific than `:not(a):not(b)`**: The list counts once, the chain counts twice. Use the same form as the pack you have to match.
- **A page's stylesheet can load before its layout's**: In the Astro documentation site, a pack imported in an MDX page came before the default pack imported in the layout. Import both in the layout, in order.
- **The contrast gate reads tokens, not pixels**: `verify-token-contrast` passed while labels over an amber or jade glow had only 4.0:1. When light or a gradient lies behind text, measure the rendered pixels, also on hover.
- **Focus set from a press can show the keyboard ring**: Calling `focus()` in a `pointerdown` handler made `:focus-visible` match after a tap in Chrome. Mark the component as pressed until the next key or blur, and leave the ring out while it is marked. Set `outline: none` as well, or the browser draws its own ring instead.
- **One class is not enough next to an app's own CSS**: `input[type="range"]` and `.content button` beat a single class. Copied components use two classes for what must not change, and set inherited text properties on buttons. `market.spec.ts` compares the computed styles with and without such rules.
- **A press is not yet a drag on a touch screen**: Seeking on `pointerdown` moved the track whenever someone scrolled the page from the waveform. For touch, wait for sideways movement or the release, and give up on `pointercancel`.
- **A drag can lose its release**: Firefox sends a `pointermove` with `buttons` 0 and the position 0,0 after the mouse leaves the window. End the drag there.
- **Copied source meets stricter compilers**: The React template of Vite turns on `noUnusedLocals`, which rejects an unused `React` import. `tsconfig.market.json` checks the copied components with those options.
- **Anchor names are shared by the whole page**: Set `anchor-scope` on the component root, or two copies of a component move each other's highlight. Put the fallback under `@supports not (anchor-scope: --name)`.
