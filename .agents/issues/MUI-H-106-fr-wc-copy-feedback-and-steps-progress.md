# MUI-H-106: `@monok-ui/wc` 58 -> 60 Light DOM Web Components (`copy-feedback` & `steps-progress`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-copy-feedback>` (`packages/wc/src/copy-feedback.ts`, `copy-feedback-register.ts`) and `<mk-wc-steps-progress>` (`packages/wc/src/steps-progress.ts`, `steps-progress-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added 8 unit tests in `packages/wc/src/wc.test.ts` (131 total).

## Key Behaviors
- `<mk-wc-copy-feedback>`: non-destructive enhancer for `[data-part="trigger"]` (or host button fallback); attrs `value`, `timeout-ms` (`3000`), `idle-label`, `copied-label`, `error-label`, `disabled`; `idle -> copied | error` with safe clipboard guard and `execCommand('copy')` fallback, auto-reset timer cleanup on `disconnectedCallback`, `aria-live="polite"`, emits `mk-copy` `{ value }` and `mk-status-change` `{ status }`, guards disconnected `attributeChangedCallback`.
- `<mk-wc-steps-progress>`: non-destructive enhancer for `[data-part="bar"]`/`[data-part="fill"]` and `[data-part="item"]` list; attrs `step`, `count`, `linear`; exposes `next()`, `prev()`, `goTo(step)`, `reset()`, syncs `role="progressbar"` `aria-valuenow`, logical `inlineSize`, `data-state="done|current|upcoming"`, emits `mk-step-change` `{ step }` and `mk-complete`, guards disconnected `attributeChangedCallback`.
