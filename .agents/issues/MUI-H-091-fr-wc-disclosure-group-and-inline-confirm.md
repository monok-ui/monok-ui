# MUI-H-091: `@monok-ui/wc` 52 -> 54 Light DOM Milestone (`disclosure-group` & `inline-confirm`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-disclosure-group>` (`packages/wc/src/disclosure-group.ts`, `disclosure-group-register.ts`) and `<mk-wc-inline-confirm>` (`packages/wc/src/inline-confirm.ts`, `inline-confirm-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added 8 unit tests in `packages/wc/src/wc.test.ts` (107 total).

## Key Behaviors
- `<mk-wc-disclosure-group>`: non-destructive enhancer for `[data-part="item"]` (`data-id`, `[data-part="trigger"]`, `[data-part="panel"]`); supports `allows-multiple` boolean attr, `expandAll()`, `collapseAll()`, and `toggle(id)`; sets `aria-expanded` and `aria-controls` while preserving hand-authored panel IDs; toggles `hidden` without deleting DOM nodes; emits `mk-change` `{ expandedIds }`; guards disconnected `attributeChangedCallback`.
- `<mk-wc-inline-confirm>`: non-destructive enhancer for `[data-part="trigger"]` (or host button fallback); supports `arming-guard-ms` (default `250`), `auto-reset-ms` (default `4000`), `idle-label`, `armed-label`, `confirmed-label`, and `disabled`; implements two-step `idle -> armed -> confirmed` ignoring rapid accidental double-clicks within `arming-guard-ms`; `Escape` cancels back to `idle`; cleans up auto-reset timer on `disconnectedCallback`; emits `mk-confirm`; guards disconnected `attributeChangedCallback`.
