# Agent Note: Phase 1 Prototype P0 & P1 Remediation Plan

Status: proposed

## Problem

An independent architectural & code audit (`codex / gpt-6.3-astra`) of the Phase 1 prototype (`packages/*`) uncovered 8 P0 defects, 12 P1 gaps, measurable WCAG AA contrast shortfalls, and static RN style duplication (`rn.js` = 83 KB for 3 components). Scaling to more components or marketplace adapters before fixing these foundation flaws will replicate bugs across every component and framework.

## Proposal

Complete the following remediation items as Phase 0 before authoring new marketplace components:

### P0 Core, DOM & RN Fixes (Must-Fix)
1. **Props replacement semantics (`packages/core/src/kernel.ts`)**: Replace merge-only `syncProps` (`{ ...props, ...partial }`) with explicit `replaceProps(next)` (so removed props like `checked` or `disabled` clear properly) and `patchProps(partial)`.
2. **Reducer commit ordering (`packages/core/src/kernel.ts`, `switch.ts`, `button.ts`)**: Commit next state and notify subscribers *before* invoking external callbacks (`onCheckedChange`, `onPress`, `onOpenChange`); add a lightweight re-entrancy queue for synchronous nested events.
3. **Async action lifecycle (`packages/core/src/machines/button.ts`)**: Introduce named cancellable timers and monotonic operation sequence IDs so stale `done` timers cannot reset a newer `loading` request and in-flight Promises cannot dispatch events after `destroy()`.
4. **Render-time controlled derivation (`packages/react/src/use-machine.ts`, `packages/react-native/src/provider.tsx`)**: Derive effective controlled state during render (`props.checked ?? snapshot.checked`) instead of lagging one frame behind in `useEffect`, and make mount/unmount StrictMode-safe.
5. **Vue `@press` double invocation (`packages/vue/src/components.ts`)**: Separate async action prop (`action`) from `@press` event emission so Vue's `@press → props.onPress` mapping never executes payment/submit callbacks twice.
6. **Interruptible `Presence` + per-document `OverlayManager` (`packages/core`, `packages/dom`)**: Replace ad-hoc `bindDialogDocumentEffects` with a document-scoped `OverlayManager` (top-layer routing for Escape/outside-click, ref-counted scroll lock, `FocusTrap`, focus restoration, background `inert`) and interruptible `Presence` (`entering ↔ exiting` + `transitionId`).
7. **Real React Native primitives (`packages/react-native/src/runtime.ts`)**: Stop returning newly allocated `makeHost()` functions per render in production; wire real `react-native` primitives by default (keeping mocks test-only) and verify inside a runnable Expo Dev Client playground on macOS Tahoe.
8. **True 120Hz RN `Sheet` gesture architecture (`packages/react-native/src/components.tsx`)**: Remove non-existent `Pressable.onGestureDrag` props and per-frame `setState` Portal rebuilds. Keep continuous frame motion in RN `Animated` / Reanimated shared values; send only discrete lifecycle events to Core FSM.

### P1 Hygiene, Contrast & Bundle Fixes
- **WCAG AA contrast calibration (`packages/tokens/src/index.ts`)**: Split decorative `accent` from text-bearing `actionBackground / actionForeground` so 13px white button text meets >= 4.5:1 (fixing Crisp `#007AFF` 4.02:1, `#1E8BFF` 3.39:1, `#24B45A` 2.71:1, Crisp Dark `#0A84FF` 3.65:1, Warm `#E54D35` 3.86:1).
- **Eliminate 6× static style duplication**: Separate static RN layout styles from dynamic theme token lookup (replacing the 83 KB 3-component `rn.js` output).
- **SSR & Framework correctness**:
  - Replace `Math.random()` IDs in Vue with deterministic IDs / Vue 3.5 `useId` (align `peerDependencies.vue` to `>=3.5.0` or add SSR-safe fallback).
  - Add `'use client'` banner to React client entrypoints.
  - Render hidden `<input name value>` in Web `Switch` when `name` is set for native HTML `<form>` compatibility.
  - Fix Angular `MkSwitchComponent.writeValue()` so model-to-view updates do not trigger `onChange` and work even when `disabled`; initialize Angular machines after `@Input` binding (`ngOnInit`) so `defaultChecked`/`defaultOpen` are respected; keep controlled Dialog effects bound to actual `snapshot().open`.
  - Preserve caller React Context in RN Portals or surface explicit dev warning when `MonokNativeProvider` is missing (avoid silent no-op sheet).

## Alternatives considered

### Deferring Core & RN fixes until after Milestone 1 adds 12 components
Rejected because every interactive component (`Checkbox`, `Slider`, `Select`, `Tabs`, `Toast`) inherits `kernel.ts`, `useMachine`, `OverlayManager`, and RN Portal/gesture patterns; fixing 8 foundation bugs once is 10× cheaper than retrofitting 12+ components across 4 frameworks.

## Acceptance criteria

- Automated regression tests in `packages/conformance` prove each of the 8 P0 scenarios (prop removal, nested dialogs + scroll lock, rapid async double-click race, controlled single-frame render parity, Vue single `@press` fire, Angular `writeValue` without `onChange`, interruptible `Presence` rapid close/reopen).
- Real Expo Dev Client (`apps/rn-playground`) and uni-app (`apps/uni-playground`) boot and render live components with zero mock-host fallbacks.
- All `actionBackground` / `actionForeground` token pairs pass >= 4.5:1 WCAG AA contrast.

## Risks

- Fixing `useMachine` controlled-render derivation across React 18/19 StrictMode requires care to avoid mutating external store state during render while avoiding stale frames.
