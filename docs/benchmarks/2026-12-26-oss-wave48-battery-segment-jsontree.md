# OSS Wave 48 Benchmark — Battery Telemetry, SegmentGroup & JSON Tree View

Date: `2026-12-26`  
Owner: `parent`  
Issue: `MUI-P-243`

## Primary Sources Studied

1. **Ark UI / Chakra UI v3 (`SegmentGroup`, `JSON Tree View`) & Mantine (`SegmentedControl`, `@mantine/spotlight`)**
   - `SegmentGroup` models a compact segmented radiogroup with WAI-ARIA keyboard roving (`ArrowLeft`/`ArrowRight` in horizontal, `ArrowUp`/`ArrowDown` in vertical, RTL-mirrored horizontal arrows, `Home`/`End`, disabled skipping) independent of any animated thumb indicator.
   - `JSON Tree View` models a cycle-safe, path-addressed expandable inspector over arbitrary JSON-like data (`dot`/`bracket` paths, depth capping, `toggle`, `expandAll`, `collapseAll`) projecting a memoized flat `visibleNodes` array so React 19 `useSyncExternalStore` stays loop-free. Note: structured data inspector, strictly distinct from charts/data-viz engines and rich-text editors.
2. **Expo Battery (`expo-battery`) Native APIs**
   - **iOS (`UIDevice.current`)**: requires `isBatteryMonitoringEnabled = true` before reading `batteryLevel` (`0.0..1.0`, `-1.0` unknown) and `batteryState` (`unknown | unplugged | charging | full`). Guarded with `#if canImport(UIKit) && !os(macOS)` so `swift test` compiles cleanly on macOS hosts.
   - **Android (`BatteryManager`)**: reads sticky broadcast `IntentFilter(Intent.ACTION_BATTERY_CHANGED)` with `EXTRA_LEVEL`/`EXTRA_SCALE` ratio and `EXTRA_STATUS` (`BATTERY_STATUS_CHARGING` / `BATTERY_STATUS_FULL`), requiring zero extra permissions or AndroidX/Play Core dependencies.

## Wave 48 Century Milestones

| Track | Milestone | Artifact |
| :--- | :--- | :--- |
| Native | **21/21 shared modules** | `MonokBatteryService.{swift,kt}` + `rn-native` + 5 UTS files (`mp-weixin`: `uni.getBatteryInfoSync`) |
| Core | **100 named subpaths milestone!** | `segment-group.ts` (#99) + `json-tree.ts` (#100) |
| Adapters & Design Pack | **40 Sculpted Solid CSS milestone! · 64 Angular standalone / 60 targets!** | `wave47.{tsx,ts}` + `wave47.css` |
| Community Marketplace | **20th community template milestone!** | `@community/invoice-line-item` (SHA-256 verified) |
