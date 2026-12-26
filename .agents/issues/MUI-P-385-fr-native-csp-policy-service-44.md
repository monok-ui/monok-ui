# MUI-P-385 — Shared Native Core #44 `MonokCspPolicyService`

- **Type:** fr
- **Status:** closed
- **Owner:** parent
- **Commit:** pending-commit

## Summary
Implement pure Swift/Kotlin `MonokCspPolicyService` (#44), verify on macOS Tahoe (`swift test` 45/45, Simulator build, `kotlinc android-36 -Werror`, JVM 273 assertions), and wire 44/44 parity across `@monok-ui/rn-native` and UTS bridges.
