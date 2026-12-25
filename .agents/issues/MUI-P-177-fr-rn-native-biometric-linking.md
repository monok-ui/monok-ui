# MUI-P-177: Wire MonokBiometricService & MonokLinkingService into @monok-ui/rn-native

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Exposed `createNativeBiometricService` and `openSafeExternalUrl` on `@monok-ui/rn-native` (TS, Swift `MonokRnNativeModule.swift`, Kotlin `MonokRnNativeModule.kt`) with full parity and Vitest coverage (**8/8** tests), so all **12** `MonokNativeCore` modules have typed bridge surfaces.
