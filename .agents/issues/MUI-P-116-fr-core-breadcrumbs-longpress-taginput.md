# MUI-P-116: Pure Zero-DOM `breadcrumbs`, `long-press` & `tag-input` (`@monok-ui/core`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add 3 zero-DOM ES2022 contracts to `@monok-ui/core` (60 -> **63 named subpaths / 64 exports**):
- `./breadcrumbs` (`computeBreadcrumbItems` head + ellipsis + tail overflow collapsing + `aria-current="page"` semantics)
- `./long-press` (`createLongPressMachine` with `thresholdMs`, scroll/pointer drift cancellation `maxMovePx`, and timer cleanup)
- `./tag-input` (`createTagInputMachine` with delimiter/paste tokenization, case-insensitive dedupe, `maxTags`, and memoized projection)
