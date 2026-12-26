# MUI-H-087: `@monok-ui/mp` 27 -> 29 Zero-DOM Modules & 74 -> 78 Easycom SFCs

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added pure zero-DOM ES2022 modules `packages/mp/src/split-button.ts` (`createMpSplitButtonModel`) and `packages/mp/src/countdown-button.ts` (`createMpCountdownButtonModel`), exported both via `packages/mp/src/index.ts` and `packages/mp/package.json` (`./split-button`, `./countdown-button`), added unit tests in `packages/mp/src/mp.test.ts`, and added 4 Vue 3 easycom SFCs with zero reserved prop collisions.

## Deliverables
- Zero-DOM modules: `split-button.ts`, `countdown-button.ts` (zero `window`, `document`, or `HTMLElement` references).
- Vue 3 easycom SFCs: `mk-split-button.vue`, `mk-countdown-button.vue`, `mk-status-incident-card.vue`, `mk-usage-quota-bar.vue`.
