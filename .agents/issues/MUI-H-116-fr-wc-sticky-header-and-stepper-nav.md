# MUI-H-116: `@monok-ui/wc` 62 -> 64 Light DOM Web Components (`sticky-header` & `stepper-nav`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-sticky-header>` (`packages/wc/src/sticky-header.ts`, `sticky-header-register.ts`) and `<mk-wc-stepper-nav>` (`packages/wc/src/stepper-nav.ts`, `stepper-nav-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added 8 unit tests in `packages/wc/src/wc.test.ts` (147 total).

## Key Behaviors
- `<mk-wc-sticky-header>`: non-destructive enhancer applying asymmetric scroll hysteresis; attrs `enter-px` (default `16`), `exit-px` (default `8`, clamped `<= enter-px`), `scroll-top`; sets `data-elevated="true|false"` and `data-state="elevated|resting"`, emits `mk-elevated-change` `{ elevated }`, guards disconnected `attributeChangedCallback`.
- `<mk-wc-stepper-nav>`: non-destructive enhancer for `[data-part="step"]` buttons; attrs `current-index`, optional `linear` progression guard, `disabled`; skips individually disabled buttons (preserving them across host disable/enable toggles via `WeakSet`), sets `aria-current="step"`, emits `mk-step-change` `{ index, id }`, guards disconnected `attributeChangedCallback`.
