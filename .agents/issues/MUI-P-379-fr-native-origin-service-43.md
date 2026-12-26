# MUI-P-379 — Shared Native Core #43 `MonokOriginService`

- **Type:** fr
- **Status:** closed
- **Owner:** parent
- **Commit:** pending-commit

## Summary
Implement pure Swift/Kotlin `MonokOriginService` (#43), verify on macOS Tahoe (`swift test` 44/44, Simulator build, `kotlinc android-36 -Werror`, JVM 266 assertions), and wire 43/43 parity across `@monok-ui/rn-native` and UTS bridges.
