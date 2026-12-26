# Wave 57 OSS Benchmark — Storage Envelopes, Byte Formatting & Search Debounce

- **Date**: 2026-12-26
- **Issue**: `MUI-P-287`
- **Scope**: Dependency-free storage key/size/TTL envelope validation (`MonokStorageEnvelopeService`), IEC/SI file-size formatting (`byte-format`), injectable-clock query debouncing (`debounce-query`), and scheduled maintenance banners (`@community/maintenance-banner`).

## References Studied

| Pattern | Open-Source / Platform References | Key Takeaway Adopted in Monok UI |
| :--- | :--- | :--- |
| **Storage Envelope Validation** | Expo SecureStore key rules, Android SharedPreferences/Keystore limits, MMKV TTL wrappers | Validate keys (`^[a-zA-Z0-9._:-]{1,64}$`), UTF-8 payload byte ceilings, and TTL expiry timestamps inside pure `MonokNativeCore` without vendoring MMKV or SQLite. |
| **Byte-Size Formatting** | `pretty-bytes`, Chrome DevTools / macOS Finder SI vs IEC units | Expose explicit `standard: 'iec' | 'si'` (`1024` vs `1000`) with finite/non-negative guards so `NaN` or negative sizes never render `-Infinity B`. |
| **Search Query Debounce** | Cmdk / Ariakit / TanStack query throttling | Injectable `setTimer`/`clearTimer` clock inside zero-DOM ES2022 `createDebounceQueryMachine` so Enter submits immediately, Escape cancels pending timers, and unit tests run deterministically with zero real sleeps. |

## Out-of-Scope Reconfirmation
- Charts/data-visualization engines and rich-text WYSIWYG editors remain explicitly out of scope.
