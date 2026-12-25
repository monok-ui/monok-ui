# MUI-H-017: Add CopyButton, Tag, NoticeBar, and AvatarGroup Light DOM Web Components

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`@monok-ui/wc` needed 4 additional non-destructive Light DOM Web Components with isolated `/register` side-effect entrypoints and guarded disconnected `attributeChangedCallback` behavior.

## Plan / Scope

- Add `copy-button.ts` / `copy-button-register.ts` (`mk-wc-copy-button`: `value` attr, safe `navigator.clipboard.writeText` + `execCommand` fallback guard, timed `copied` state, `copy` event, label swap/restore).
- Add `tag.ts` / `tag-register.ts` (`mk-wc-tag`: `tone` / `removable` / `disabled` / `value` attrs, non-destructive cancelable `remove` event).
- Add `notice-bar.ts` / `notice-bar-register.ts` (`mk-wc-notice-bar`: `tone` `info`/`warning`, `closable` attr, non-destructive hide-on-dismiss, cancelable `close` event, `show()` restore).
- Add `avatar-group.ts` / `avatar-group-register.ts` (`mk-wc-avatar-group`: `max` attr, non-destructive hiding of excess `[data-part="item"]` nodes, overflow `+N` badge count).
- Export all 4 elements and `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`.
- Guard every `attributeChangedCallback` with `if (this.isConnected)`.
- Add `happy-dom` tests in `packages/wc/src/wc.test.ts` (21 tests total).

## Verification

- `pnpm --filter @monok-ui/wc run build` — passed (`tsc -p tsconfig.json`, exit 0).
- `pnpm --filter @monok-ui/wc run test` — `1 passed (1)`, `21 passed (21)`.
- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 111 boundary target(s).`
