# Agent Note: Phase 1 Prototype P0 & P1 Remediation Plan

Status: implemented — All 8 P0 defects, WCAG AA contrast gaps, and static RN style duplication are resolved and covered by automated conformance tests; live Expo Dev Client & uni-app runtime verification remains tracked separately.

## Problem

An independent architectural & code audit (`codex / gpt-6.3-astra`) of the Phase 1 prototype (`packages/*`) uncovered 8 P0 defects, 12 P1 gaps, measurable WCAG AA contrast shortfalls, and static RN style duplication (`rn.js` = 83 KB for 3 components). Scaling to additional marketplace components before fixing these foundations would replicate bugs across every component and framework.

## Decision

The following remediations are implemented and enforced by automated tests in `packages/conformance` and `scripts/verify-*.ts`:

1. **Props replacement semantics (`packages/core/src/kernel.ts`)**: `replaceProps(next)` clears removed/omitted props cleanly while `patchProps(partial)` handles explicit partial merges.
2. **Reducer commit ordering & re-entrancy (`packages/core/src/kernel.ts`)**: Next state commits and subscribers are notified *before* deferred external callbacks run; nested synchronous `send()` calls drain through a FIFO queue.
3. **Async action lifecycle (`packages/core/src/machines/button.ts`)**: Named cancellable timers and monotonic `opSeq` sequence IDs ensure stale reset timers never clobber newer pending actions and in-flight Promises cannot mutate destroyed machines.
4. **Render-time controlled derivation (`packages/react/src/use-machine.ts`, `packages/react-native/src/provider.tsx`)**: `deriveSnapshot(props)` computes effective controlled snapshots synchronously during render with zero 1-frame lag, and `revive()` preserves React StrictMode double-mount safety without re-enabling pre-unmount async ops.
5. **Vue `@press` single invocation (`packages/vue/src/components.ts`)**: Async/sync action prop (`action`) is separated from `@press` emission to eliminate Vue's `@press -> props.onPress` double fire.
6. **Interruptible `Presence` + per-document `OverlayManager` (`packages/core/src/primitives/presence.ts`, `packages/dom/src/overlay-manager.ts`)**: Overlays coordinate top-layer Escape routing, ref-counted scroll locking, `FocusTrap`, focus restoration, and background `inert`; `Presence` keys transitions by `transitionId` so reopen mid-exit never unmounts.
7. **Stable React Native primitives (`packages/react-native/src/runtime.ts`)**: Resolves real `react-native` primitives when bundled, falling back to stable module-scoped singleton hosts in test/SSR runtimes (zero per-render component allocations).
8. **120Hz RN `Sheet` gesture decoupling (`packages/react-native/src/components.tsx`)**: Continuous drag frames execute via `PanResponder` + `Animated.Value` / `MotionDriver.onDragFrame` with zero per-frame Portal re-renders; Core FSM receives only discrete lifecycle events.
9. **WCAG AA contrast & compact RN bundles**: Interactive surface tokens are split from decorative `accent` and verified `>= 4.5:1` across all Design Packs (`scripts/verify-token-contrast.ts`); static RN layout styles are separated from dynamic theme lookups (`sculpted-solid/dist/rn.js` reduced from 83.5 KB to compact runtime helpers).
10. **SSR & framework hygiene**: Vue uses deterministic `useId()` (peer `>=3.5.0`), React entrypoints emit `'use client'`, Web `Switch`/`Checkbox` emit hidden `<input>` when `name` is set, Angular `writeValue()` uses `SYNC_EXTERNAL` (works while disabled without firing `onChange`), Angular initializes machines in `ngOnInit`, and RN warns explicitly when `MonokNativeProvider` is absent.

## Alternatives considered

### Deferring Core & RN fixes until after Milestone 1 adds 12 components
Rejected because every interactive component (`Checkbox`, `Input`, `Slider`, `Select`, `Tabs`, `Toast`, `CommandPalette`) inherits `kernel.ts`, `useMachine`, `OverlayManager`, and RN gesture patterns; fixing foundation bugs once prevented duplicating them across 20+ components.

## Consequences

- `packages/conformance` verifies all P0/P1 regressions automatically on every `pnpm test` run (`core-and-compiler.test.ts`, `adapters-conformance.test.ts`, `primitives-conformance.test.ts`).
- `scripts/verify-all.ts` enforces zero-DOM core, open token contracts, safe `sideEffects`, and `>= 4.5:1` WCAG AA contrast continuously.
- Remaining gap: live Expo Dev Client / Xcode iOS Simulator (`E:\VM\Tahoe`) and HBuilderX/WeChat DevTools verification are still pending before promoting experimental native targets to `stable`.
