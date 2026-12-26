# MUI-H-086: `@monok-ui/wc` 50 -> 52 Light DOM Milestone (`split-button` & `countdown-button`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-split-button>` (`packages/wc/src/split-button.ts`, `split-button-register.ts`) and `<mk-wc-countdown-button>` (`packages/wc/src/countdown-button.ts`, `countdown-button-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added unit tests in `packages/wc/src/wc.test.ts`.

## Key Behaviors
- `<mk-wc-split-button>`: non-destructive enhancer for `[data-part="primary"]`, `[data-part="toggle"]`, and `[data-part="menu"]`; sets `aria-haspopup="menu"`, `aria-expanded`, and optional `aria-controls`; handles `ArrowDown` open and `Escape` close (IME-safe via `isComposing || keyCode === 229`); emits `mk-primary-action` and `mk-open-change`; guards disconnected `attributeChangedCallback`.
- `<mk-wc-countdown-button>`: non-destructive enhancer for `[data-part="button"]` (or host fallback); attributes `cooldown` (default `60`), `idle-label`, and `disabled`; exposes `trigger()`, `reset()`, `remainingSeconds`, and `coolingDown`; disables during cooldown; emits `mk-send`; cleans up interval on `disconnectedCallback`; guards disconnected `attributeChangedCallback`.
