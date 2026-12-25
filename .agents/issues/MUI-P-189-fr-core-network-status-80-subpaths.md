# MUI-P-189: Core machine network-status.ts (80 named subpaths milestone)

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added zero-DOM anti-flapping `network-status.ts` FSM (`offlineDebounceMs` default `1500ms`, immediate `online` recovery, `isExpensive`/`isConstrained`/`shouldDegradeMedia` hints), bringing `@monok-ui/core` to **80 named subpaths / 81 exports milestone**!
