# MUI-P-343: Reject Trailing `-` and `+` in SemVer 2.0.0 Parsers (`1.2.3-` / `1.2.3+`)

- **Status:** closed
- **Type:** bug
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Caught during Helium Wave 50 (`MUI-H-142`): `parseSemver2('1.2.3-')` returned a valid stable version instead of `null` because `preStr ? preStr.split('.') : []` ignored an empty prerelease suffix after `-`. Similarly reject empty build suffix after `+`.

## Outcome
Fixed across `packages/core/src/machines/semver-2.ts`, `MonokSemverService.swift`, `MonokSemverService.kt`, `rn-native/src/index.ts`, and `utssdk/{mp-weixin,web}/index.uts`, with regression assertions added. (Helium Wave 52 will sync `packages/wc` and `packages/mp`.)
