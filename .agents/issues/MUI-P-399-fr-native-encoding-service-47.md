# MUI-P-399 — Shared Native Core #47 `MonokEncodingService`

- **Type:** fr
- **Status:** closed
- **Owner:** parent
- **Commit:** pending-commit

## Summary
Implement pure Swift/Kotlin `MonokEncodingService` (#47), verify on macOS Tahoe (`swift test` 48/48, Simulator build, `kotlinc android-36 -Werror`, JVM 293 assertions), and wire 47/47 parity across `@monok-ui/rn-native` and UTS bridges.
