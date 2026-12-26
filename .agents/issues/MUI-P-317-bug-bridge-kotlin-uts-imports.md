# MUI-P-317: Fix Missing Service/Type Imports in Kotlin RN Bridge & UTS Plugin Files

- **Status:** closed
- **Type:** bug
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
During Wave 62 audit, discovered missing top-level imports for Wave 49–61 `Monok*Service` classes in `MonokRnNativeModule.kt` and corresponding `interface.uts` / Swift / Kotlin imports across `utssdk/{app-ios,app-android,mp-weixin,web}/index.uts`.

## Outcome
Added all missing imports so Expo Gradle linking and HBuilderX UTS compilation resolve every bridged symbol cleanly.
