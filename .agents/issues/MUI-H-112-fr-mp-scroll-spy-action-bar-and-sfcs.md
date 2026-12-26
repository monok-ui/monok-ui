# MUI-H-112: `@monok-ui/mp` 37 -> 39 Zero-DOM Modules & 94 -> 98 Easycom SFCs

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added pure zero-DOM ES2022 headless modules `packages/mp/src/scroll-spy.ts` (`computeMpScrollSpyActive`, `createMpScrollSpyModel`) and `packages/mp/src/action-bar.ts` (`createMpActionBarModel`), exported both via `packages/mp/src/index.ts` and `packages/mp/package.json` (`./scroll-spy`, `./action-bar`), added 8 unit tests in `packages/mp/src/mp.test.ts` (103 total), and added 4 Vue 3 easycom SFCs under `packages/mp/sfc/` (98 total).

## Deliverables
- Zero-DOM modules: `scroll-spy.ts`, `action-bar.ts` (zero `window`/`document`/`HTMLElement`).
- Easycom SFCs (zero Vue reserved prop collisions): `mk-scroll-spy.vue`, `mk-action-bar.vue`, `mk-webhook-secret-card.vue`, `mk-release-note-card.vue`.
