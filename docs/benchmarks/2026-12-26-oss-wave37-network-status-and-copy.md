# OSS Benchmark — Wave 37 (Network Status, Anti-Flapping Offline Banner, Low Data Mode)

- **Date:** 2026-12-26
- **Issue:** `MUI-P-187`
- **Scope check:** Zero charts/data-viz engines, zero rich-text editors, zero `backdrop-filter` defaults.

## Primary Sources Reviewed

1. **Apple `NWPathMonitor` (`Network.framework`) & Android `ConnectivityManager` / `NetworkCapabilities`**
   - Differentiate true `offline` from captive-portal / `unvalidated` connections (`NET_CAPABILITY_VALIDATED` on Android).
   - Surface `isExpensive` (`!NET_CAPABILITY_NOT_METERED`) and `isConstrained` (Low Data Mode / satellite) so UI degrades heavy media/auto-downloads gracefully.
   - Always use `[weak self]` + `monitor.cancel()` on iOS and `unregisterNetworkCallback` on Android to prevent leaks.
   - **Monok UI decision (`MUI-P-188`):** Add **13th** shared zero-RN/UTS/AndroidX native module `MonokNetworkService.{swift,kt}`, live-verified on macOS Tahoe.

2. **Anti-Flapping Offline Banner UX Pattern**
   - Showing an offline banner instantaneously causes visual flicker during Wi-Fi/Cellular handoffs. Debounce transitions to `offline` (default `1500ms`), while restoring `online` immediately when validated connectivity returns.
   - **Monok UI decision (`MUI-P-189`):** Add zero-DOM `network-status.ts` anti-flapping FSM (**80 named core subpaths milestone!**).
