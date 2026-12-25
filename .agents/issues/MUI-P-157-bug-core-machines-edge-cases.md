# MUI-P-157: Fix 6 core machine edge-case bugs found in Wave 33 audit

- Status: closed
- Type: bug
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Bugs Fixed
1. `time-field.ts`: `SET_VALUE` silently reset malformed strings to `09:00` and emitted `onValueChange('09:00')`; toggling `includeSeconds` `true -> false` while `activeSegment === 'second'` caused `STEP`/`SET_DIGIT`/`KEY` to mutate hidden `second`.
2. `avatar.ts`: `getAvatarInitials(..., { maxChars: NaN })` produced empty string or `?` because `Math.max(1, Math.min(2, NaN)) === NaN`.
3. `pull-refresh.ts`: `NaN`/`Infinity` `thresholdPx`, `maxPullPx`, or `damping` turned `progress`/`distancePx` into `NaN` and prevented arming.
4. `tag-input.ts`: empty delimiter `""` in `delimiters` split input per character via `(?:,||\r?\n)+`; `REMOVE_TAG` removed all duplicates when `allowDuplicates: true`.
5. `hover-card.ts`: `openDelayMs`/`closeDelayMs` set to `NaN` passed `NaN` into `effects.schedule(...)`.
6. `breadcrumbs.ts`: `itemsBeforeCollapse`/`itemsAfterCollapse` set to `NaN` caused `items.slice(0, NaN)` to return an empty head.
