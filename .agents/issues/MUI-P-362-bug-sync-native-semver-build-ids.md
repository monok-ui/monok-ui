# MUI-P-362: Sync SemVer 2.0.0 Empty Build ID Rejection to Swift & Kotlin (#35)

- **Status:** closed
- **Closed:** 2026-12-26
- **Commit:** pending-commit
- **Type:** bug
- **Owner:** parent
- **Created:** 2026-12-26

## Scope
Align `MonokSemverService.swift` and `MonokSemverService.kt` (plus `rn-native` and UTS web/mp fallbacks) with `MUI-P-356` so `1.2.3+build..1`, `1.2.3+build.`, and `1.2.3+.build` are rejected identically across Core, Swift, Kotlin, WC, MP, RN, and UTS.
