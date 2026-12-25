# MUI-H-062: `@monok-ui/mp` Zero-DOM `callout` + `time-field` Models & 54 -> 58 Easycom SFCs

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added zero-DOM ES2022 modules `packages/mp/src/callout.ts` (`getMpCalloutSemantics`) and `packages/mp/src/time-field.ts` (`createMpTimeFieldModel`) with zero `window`/`document`/`HTMLElement` references, exported them from `packages/mp/src/index.ts` and `packages/mp/package.json` (`./callout`, `./time-field`), added 5 unit tests in `packages/mp/src/mp.test.ts`, and added 4 Vue 3 easycom SFC templates (`54 -> 58` total): `mk-callout.vue`, `mk-data-list.vue`, `mk-time-field.vue`, and `mk-changelog-entry.vue`.
