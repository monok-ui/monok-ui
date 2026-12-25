# Defensive Patterns

Hard-won cross-platform invariants and failure modes for Monok UI. Read before modifying state kernels, overlays, forms, native bridges, or mini-program styling.

## 1. Core State Machines & Controlled Props

- **Never lag controlled props behind render via `useEffect`**: Derive effective controlled values during render (`props.checked ?? internalState`). Commit-phase effects may update callback refs or platform side effects, never the primary displayed value.
- **Never merge-patch full prop snapshots**: Using `{ ...prevProps, ...nextProps }` retains deleted props (`checked`, `disabled`, `loading`) forever. Separate `replaceProps(fullNext)` from `patchProps(partial)`.
- **Commit before callbacks**: Always compute → commit → notify subscribers before calling user callbacks (`onPress`, `onCheckedChange`, `onOpenChange`) so synchronous re-entrant events cannot be overwritten by an outer reducer return.
- **Guard every async timer & Promise**: Tag async operations with a monotonic sequence ID and cancel named timers on state re-entry and `destroy()`. A stale `done` timer must never reset a newer `loading` operation.

## 2. Overlays, Presence & Portal Context

- **Interruptible exit transitions**: `Presence` must allow `entering ↔ exiting` reversals keyed by `transitionId`. Never let an older `transitionend` or native animation completion callback unmount a newly reopened overlay.
- **Single per-document `OverlayManager`**: Never attach independent `window` Escape listeners or raw `document.body.style.overflow` saves per dialog instance. Use ref-counted scroll locks, top-of-stack Escape routing, focus traps, and background `inert`.
- **Portal design-scope inheritance**: Portals escape their DOM/View ancestry. Explicitly propagate active Design Pack scope (`data-mk-design`, `data-mk-mode`) and RN Context into portaled overlays.
- **Fail loudly when `MonokNativeProvider` is absent**: Do not silently no-op `mountPortal` so a `Sheet` disappears with zero feedback in dev mode.

## 3. Framework-Specific Pitfalls

- **Vue `onPress` + `@press` double fire**: Vue maps `@press` listeners to `props.onPress`. Never declare both an `onPress` prop and a `press` emit that both invoke the callback inside one handler.
- **Angular `ControlValueAccessor` directionality**: `writeValue()` is model → view and must NOT fire `onChange`, and must still update the visual state while `disabled` is true. Initialize machines in `ngOnInit` (not field initializers before `@Input` assignment).
- **Light DOM Web Components & Hydration**: Without Shadow DOM, never move, delete, or rewrite framework-owned child DOM nodes inside `connectedCallback` (breaks Angular `NG0500` hydration and Svelte/Solid reactivity).
- **Deterministic SSR IDs**: Never call `Math.random()` to generate `aria-labelledby` / `id` attributes; use framework `useId()` or SSR-safe scoped counters.

## 4. React Native & Shared Native Bridges

- **Zero per-frame JS/React work on 120Hz gestures**: Never drive sheet drag offsets with React `setState` or Portal re-mounts on move events. Run continuous gesture physics on UI thread (Reanimated / `Animated`), emitting only discrete events (`DRAG_START`, `DISMISS`) to Core FSM.
- **Native dismissal vs controlled `open={true}`**: Distinguish `requestClose`, `willDismiss`, and `didDismiss` with a `presentationId`. When business logic may block dismissal, prevent OS interactive dismissal natively until JS approves.
- **No arbitrary children over JSON bridges**: Only data-driven native services (`Haptics`, `Alert/ActionSheet`, fixed `DatePicker`, `MediaPreview`) cross the shared Swift/Kotlin bridge. Arbitrary-children containers (`<Sheet><Form /></Sheet>`) stay in the platform's own rendering tree.
- **Single shared native binary per app**: Marketplace visual components must never embed private copies of Swift/Kotlin native modules (causes CocoaPods/Kotlin symbol collisions).

## 5. uni-app & Mini-Program Constraints

- **WeChat `<page-container>` limit**: WeChat Mini-Program allows at most **one** `<page-container>` per page. Route multiple sheets through a single page-level `OverlayHost`.
- **WXSS & bundle budget**: Never ship `@layer` or unsupported attribute combinators to WXSS; never blindly convert `px → rpx`; never unconditionally set `virtualHost: true` on measured/multi-root components; keep static layouts decoupled from 6× theme permutations to stay safely inside the 2 MB package cap.
- **Bundle sideEffects**: Always keep `["**/*.css", "**/*.wxss", "**/register.js", "**/register.mjs"]` in `sideEffects` so tree-shaking never strips stylesheets or WC registrations.
