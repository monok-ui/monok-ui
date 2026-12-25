# MUI-P-165: 11th shared native module MonokBiometricService (Tahoe verified)

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Add pure Swift (`LocalAuthentication`) and pure Kotlin (platform `BiometricManager`/`BiometricPrompt` API 28/29+, zero AndroidX dependency) `MonokBiometricService.{swift,kt}` with unified error mapping (`lockout`, `lockout_permanent`, `not_enrolled`, `no_hardware`, `passcode_not_set`, `user_cancel`, `user_fallback`) and non-retryable lockout guards. Live-verify on macOS Tahoe.
