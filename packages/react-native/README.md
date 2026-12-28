# `@monok-ui/react-native`

React Native adapter binding `@monok-ui/core` state machines and `@monok-ui/tokens` to pluggable RN primitives, motion drivers, and optional haptics.

- **Version**: `0.2.0`
- **License**: MIT
- **Side Effects**: `false`
- **Dependencies**: `@monok-ui/core`, `@monok-ui/styles`, `@monok-ui/tokens`
- **Peer Dependencies**: `react >=18.0.0`, `react-native >=0.73.0`, and optionally `react-native-gesture-handler >=3.0.0`

## Entrypoints

| Subpath | Source | Purpose |
| :--- | :--- | :--- |
| `.` | `src/index.ts` | Re-exports `runtime`, `provider`, `components`, `primitives`, `mobile`, `wave4`, and `wave8`. |
| `./runtime` | `src/runtime.ts` | `getRnPrimitives`, `setRnPrimitives`, `FallbackAnimatedValue`, `defaultMotionDriver`, and driver interfaces. |
| `./provider` | `src/provider.tsx` | `MonokNativeProvider`, `useMonokNative`, `useRnMachine`, `resetMissingProviderWarningForTests`. |
| `./components` | `src/components.tsx` | `Button`, `Switch`, `Sheet`, `Tabs`, and `computeRubberBandOffset`. |
| `./primitives` | `src/primitives.tsx` | `Box`, `Stack`, `Divider`, `Card`, `Badge`, `Checkbox`, `Input`, `Accordion`. |
| `./mobile` | `src/mobile.tsx` | `LivePill`, `SegmentedControl`, `ToolCallCard`, `HoldToConfirm`. |

> Note: `wave4.tsx` and `wave8.tsx` are re-exported from the root entrypoint `.` rather than dedicated subpath keys in `package.json`.

## Runtime & Provider

- **Runtime (`./runtime`)**: `getRnPrimitives()` resolves primitives in order: (1) explicit `setRnPrimitives(...)` injection for tests/custom renderers, (2) real `react-native` in Metro/Expo/RN apps, or (3) pre-allocated stable singleton fallbacks for Node/SSR tests (never allocated per render). Exports `HapticsDriver`, `MotionDriver`, `RnBackHandler`, `RnAnimatedValueLike`, `RnAnimatedLike`, `RnPanGestureState`, `RnPanResponderLike`, and `RnPrimitives`.
- **Provider (`./provider`)**: `MonokNativeProvider` supplies context (`MonokNativeContextValue`) for theming, optional haptics, and motion drivers. `design` takes a Design Pack, such as `liquidGlass()` from `@monok-ui/design-liquid-glass/rn`. `useRnMachine` connects any `@monok-ui/core` machine to React Native state cleanly.

## Native drags

Install `react-native-gesture-handler` 3 or newer, and rebuild the app. There is nothing to set up. Rows, tabs, sliders, sheets without `detents`, side panels, banners and reordered rows then follow the finger on the native side, also while JavaScript is busy. Without it, `PanResponder` moves them. The look and the distances are the same.

Three drags always run through JavaScript: PullToRefresh, because it depends on how far the content has scrolled, the height of a sheet with `detents`, because the native side cannot animate layout, and the letters of ListIndex, because each one is reported to the app.

## Wave 4 & Wave 8 Exports (root `.`)

- **Wave 4 (`src/wave4.tsx`)**: `Progress`, `Rating`, `NumberInput`, `NoticeBar`, `Result`, `Price`, `CountDown`, `ActionSheet` (with `NativeActionSheetItem` / `NativeActionSheetDriver`).
- **Wave 8 (`src/wave8.tsx`)**: `Carousel`, `Tag`, `Timeline`, `AvatarGroup`, `EmptyState`, `Skeleton`, `Banner`.

## Scripts

```sh
pnpm --filter @monok-ui/react-native run build
pnpm --filter @monok-ui/react-native run typecheck
```

## License

MIT
