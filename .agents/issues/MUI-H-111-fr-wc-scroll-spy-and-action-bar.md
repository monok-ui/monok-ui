# MUI-H-111: `@monok-ui/wc` 60 -> 62 Light DOM Web Components (`scroll-spy` & `action-bar`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-scroll-spy>` (`packages/wc/src/scroll-spy.ts`, `scroll-spy-register.ts`) and `<mk-wc-action-bar>` (`packages/wc/src/action-bar.ts`, `action-bar-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added 8 unit tests in `packages/wc/src/wc.test.ts` (139 total).

## Key Behaviors
- `<mk-wc-scroll-spy>`: non-destructive enhancer for `<nav>`/`[data-part="link"]` (`href="#section-id"`); attrs `offset-px` (`80`), `scroll-top`, `viewport-height`, `scroll-height`; sets `aria-current="location"` on active link, bottom-snap activation for short trailing sections, emits `mk-active-change` `{ activeId }`, guards disconnected `attributeChangedCallback`.
- `<mk-wc-action-bar>`: non-destructive enhancer for bulk-selection toolbar; attrs `selected-count`, `count-label`, `disabled`; auto-sets `hidden` when `0`, syncs `[data-part="count"]`, wires `[data-part="clear"]` & `[data-part="action"]` buttons with `data-action-id`, preserves individually disabled child buttons across host disable/enable toggles, emits `mk-action` `{ actionId }` and `mk-clear` `{ previousCount }`, guards disconnected `attributeChangedCallback`.
