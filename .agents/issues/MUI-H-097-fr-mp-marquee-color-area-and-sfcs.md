# MUI-H-097: `@monok-ui/mp` 31 -> 33 Zero-DOM Modules & 82 -> 86 Easycom SFCs

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added pure zero-DOM ES2022 headless modules `packages/mp/src/marquee.ts` (`createMpMarqueeModel`) and `packages/mp/src/color-area.ts` (`createMpColorAreaModel`), exported both via `packages/mp/src/index.ts` and `packages/mp/package.json` (`./marquee`, `./color-area`), added 8 unit tests in `packages/mp/src/mp.test.ts` (79 total), and added 4 Vue 3 easycom SFCs under `packages/mp/sfc/` (86 total).

## Deliverables
- Zero-DOM modules: `marquee.ts`, `color-area.ts` (zero `document`/`window`/`HTMLElement`).
- Easycom SFCs (zero Vue reserved prop collisions): `mk-marquee.vue`, `mk-color-area.vue`, `mk-member-invite-row.vue`, `mk-session-device-row.vue`.
