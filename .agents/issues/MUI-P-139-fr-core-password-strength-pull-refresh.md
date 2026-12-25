# MUI-P-139: Pure Zero-DOM `password-strength` & `pull-refresh` (`@monok-ui/core`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add zero-DOM ES2022 `password-strength.ts` (`evaluatePasswordStrength` returning `0..4` score, checklist, and `meterInput`) and `pull-refresh.ts` (`createPullRefreshMachine` with rubber-band damping and `idle/pulling/armed/refreshing/done` states) to `@monok-ui/core` (**68 named subpaths / 69 exports**).
