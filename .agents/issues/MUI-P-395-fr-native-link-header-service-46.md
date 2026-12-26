# MUI-P-395 — Shared Native Core #46 `MonokLinkHeaderService`

- **Type:** fr
- **Status:** closed
- **Owner:** parent
- **Commit:** pending-commit

## Summary
Implement pure Swift/Kotlin `MonokLinkHeaderService` (#46), verify on macOS Tahoe (`swift test` 47/47, Simulator build, `kotlinc android-36 -Werror`, JVM 289 assertions), and wire 46/46 parity across `@monok-ui/rn-native` and UTS bridges.
