# MUI-P-097: Use `marginStart` in RN `AvatarGroup` for `I18nManager.isRTL` Support

- **Type**: `bug`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Replaced `marginLeft` with `marginStart` in `packages/react-native/src/wave8.tsx` (`AvatarGroup`) so avatar overlap mirrors cleanly when `I18nManager.isRTL` is active.
