# MUI-P-175: Suppress no-op transfer callbacks & guard mention replacement bounds

- Status: closed
- Type: bug
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Bugs Fixed
1. `packages/core/src/machines/transfer.ts`: `commit()` fired `onTargetChange` and reallocated state even when `MOVE_TO_TARGET`/`MOVE_TO_SOURCE`/`MOVE_ALL_*` produced no change.
2. `packages/core/src/machines/mentions.ts`: `applyMentionReplacement` duplicated characters when `startIndex > endIndex` or out of range.
