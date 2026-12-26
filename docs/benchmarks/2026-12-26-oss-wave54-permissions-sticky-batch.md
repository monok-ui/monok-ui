# Wave 54 OSS Benchmark — Permission Status, Sticky Elevation & Batch Selection

- **Date**: 2026-12-26
- **Issue**: `MUI-P-272`
- **Scope**: Read-only native permission status normalization (`MonokPermissionStatusService`), scroll-hysteresis sticky headers (`sticky-header`), Shift-range row selection (`batch-select`), and tabular pricing comparison rows (`@community/pricing-comparison-row` #25 milestone).

## References Studied

| Pattern | Open-Source / Platform References | Key Takeaway Adopted in Monok UI |
| :--- | :--- | :--- |
| **Read-only permission status** | Apple `UNAuthorizationStatus` / `AVAuthorizationStatus`; Android `Context.checkSelfPermission` & `NotificationManager.areNotificationsEnabled()` | Separate **read-only status queries** from prompting: normalize into `granted`, `denied`, `not_determined`, `restricted`, `limited`, `unavailable` with zero third-party SDKs (no `react-native-permissions` vendoring). |
| **Sticky header hysteresis** | Linear / Stripe docs sticky toolbars, Headless UI scrolled header hooks | Apply asymmetric hysteresis (`enterPx` > `exitPx`, e.g. `12px` / `4px`) so scrolling near a threshold never rapidly flickers hairline borders or elevation shadows. |
| **Batch row selection** | TanStack Table row selection, Gmail / Linear Shift-range lists | Track `anchorId` + memoized `selectedIds` array (preventing React 19 `useSyncExternalStore` update loops), supporting `TOGGLE`, `SELECT_RANGE`, `SELECT_ALL`, and `CLEAR` with disabled-item skipping. |
| **Pricing comparison row** | Vercel / Linear / Stripe pricing matrices | Support semantic `boolean` (`Included` / `Not included` accessible labels) and string tier cells in a single flat inset-hairline row with zero `backdrop-filter`, logical CSS, and `forced-colors: active`. |

## Out-of-Scope Reconfirmation
- Charts/data-visualization engines and rich-text WYSIWYG editors remain explicitly out of scope.
- Prompting OS permissions or bundling platform `Info.plist`/`AndroidManifest` mutators stays outside `MonokNativeCore` so zero unintended App Store / Play Store privacy flags are triggered.
