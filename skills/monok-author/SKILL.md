---
name: monok-author
description: Author a brand-new Monok UI marketplace component or Design Pack from scratch with zero-DOM @monok-ui/core behavior contracts, 3-tier scoped tokens, RTL logical CSS, forced-colors HCM, WCAG 2.1 AA contrast (0.04045 threshold), declarative monok.manifest.json, and all 7 mechanical verification gates.
---

# Monok UI — Component & Design Pack Authoring (`monok-author`)

Use this workflow when authoring a new component (e.g. `@community/flight-card`) or a new Design Pack for the Monok UI open component marketplace.

## Architectural Invariants (Must Hold)

1. **Inward dependency flow only**: Never edit `@monok-ui/core` or `@monok-ui/tokens` to register a marketplace component or add a closed design-language union.
2. **Zero-DOM `@monok-ui/core`**: Shared behavior contracts compile with `lib: ["ES2022"]` only — zero `window`, `document`, `HTMLElement`, framework imports, or visual fields.
3. **Memoize projected arrays (incl. helper calls)**: `kernel.ts` `shallowValueEqual` compares 1-level array elements with `Object.is`. Any machine returning derived arrays (`days`, `cells`, `tokens`, `filteredItems`, `visibleNodes`, `columns`) — directly OR via helper functions (`build*`, `filter*`, `compute*`, `derive*`) — MUST memoize them with `cachedKey` (or closure `last*Key`) to prevent React 19 `useSyncExternalStore` update loops.
4. **IME composition & finite-number safety**: Guard keyboard `Enter`/`Escape`/typeahead handlers with `isImeComposing(event)` (`isComposing || nativeEvent?.isComposing || keyCode === 229`), guard numeric math with `Number.isFinite(...)`, and prefix every React `.tsx` client module with `'use client';`.
5. **Three-tier scoped tokens, RTL & Forced-Colors**: `--mk-app-*`, `--mk-<design>-*`, and `--mk-<design>-<component>-*` under `[data-mk-design="<design>"][data-mk-mode="light|dark"]`. Use CSS logical properties (`inset-inline-*`, `padding-inline`, `margin-inline-*`, `border-inline-*`, `text-align: start`) — including in inline React/Vue/Angular styles — ship `@media (forced-colors: active)` system-color fallbacks, strip unsupported `@media` blocks from MP WXSS, and meet WCAG 2.1 AA `>= 4.5:1` (`0.04045` sRGB threshold). Compare Design Pack parity with `diffDesignPackTokens` from `@monok-ui/tokens`.
6. **Native service boundary (31 shared `MonokNativeCore` modules)**:
   - Attach `UIAlertController.presentationController?.delegate` *before* calling `present(...)` on iOS.
   - Convert CSS `#RRGGBBAA` → Android `#AARRGGBB` in Kotlin theme payload parsers.
   - Restrict URL schemes in `MonokMediaPreviewService` and `MonokShareService` strictly to `http`/`https`, and enforce `https:` + `*.domain` anti-spoof allowlists in `MonokLinkingService`.
   - Default `localOnly: true` for sensitive writes in `MonokClipboardService` (Android 13 `EXTRA_IS_SENSITIVE`, iOS silent `hasStrings`), and never auto-retry lockout errors in `MonokBiometricService`.
   - Release `NWPathMonitor` with `[weak self]` + `cancel()` in `MonokNetworkService`, use tag-based ref-counted leases in `MonokKeepAwakeService` and `MonokScreenSecurityService` (Android `FLAG_SECURE`, iOS `isCaptured`), treat resizable-window orientation locks as `preferenceOnly` in `MonokOrientationService`, query `MonokDeviceStateService` (`shouldThrottleMotion` / `shouldDisableOpticalBlur`), guard `locale.currency?.identifier` with `#available(macOS 13, iOS 16, *)` fallback to `currencyCode` in `MonokLocaleService`, and preserve the original baseline level in `MonokBrightnessService`.
   - Never bundle private copies of `MonokNativeCore` inside visual components.
   - Avoid deprecated `HapticFeedbackConstants.FLAG_IGNORE_GLOBAL_SETTING` (call `view.performHapticFeedback(constant)`).
   - Keep `MonokAppMetaService` pure stdlib/OS (`Bundle.main` / `PackageManager` with API 28 `longVersionCode`, API 30 `getInstallSourceInfo`, API 33 `PackageInfoFlags` guards — zero Play Core SDK), enable `UIDevice.current.isBatteryMonitoringEnabled` before reading `MonokBatteryService`, use `CryptoKit.SHA256` / `java.security.MessageDigest` in `MonokCryptoService`, query `MonokDeviceInfoService` / `MonokAccessibilityService` (`fontScale >= 1.3`, `ANIMATOR_DURATION_SCALE == 0f`), subtract `navigationBars()` from API 30 `WindowInsets.Type.ime()` in `MonokKeyboardService`, keep `MonokPermissionStatusService` read-only (zero prompts/SDKs), block credentials/control-chars/`..` traversal in `MonokDeepLinkParserService`, validate key charset/size/TTL in `MonokStorageEnvelopeService` (zero MMKV/SQLite), validate hex with `/^[0-9a-fA-F]+$/` + exact `0.04045` threshold in `MonokContrastService`, reject Gregorian rollover dates in `MonokDateFormatService`, and redact PII/secrets identically via `MonokPrivacyMaskService`.
7. **MIT License & Supply-Chain Safety**: `"license": "MIT"`, safe relative paths, SHA-256 hashes for copied source files, and **zero** install scripts.
8. **Scope boundary**: Do not author charting/data-viz engines or WYSIWYG rich-text editors as Monok marketplace items.

## Authoring Checklist

1. Reuse an existing `@monok-ui/core` contract when applicable; declare only the concrete `(framework × platform × renderer)` implementations actually built and tested.
2. For Web Light DOM WC elements, never mutate framework-owned child DOM nodes while disconnected or inside `connectedCallback` (guards SSR/hydration).
3. Keep `"sideEffects": ["**/*.css", "**/*.wxss", "**/*register.js"]` on packages exporting styles or WC registrations.
4. Author `monok.manifest.json` with `schemaVersion: "1"`, `license: "MIT"`, non-empty `ai` metadata (`summary`, `useWhen`, `avoidWhen`), and accurate `package.name`/`package.subpath`.
5. Validate with all 7 mechanical gates + dry-run install:
   ```sh
   monok validate ./monok.manifest.json
   pnpm run build:registry
   monok stats --json
   pnpm run verify
   monok add @scope/your-component --framework react --platform web --dry-run
   ```
   `pnpm run verify` runs `verify-agent-notes`, `verify-md-links`, `verify-package-boundaries`, `verify-token-contrast`, `verify-registry-exports`, `verify-manifest-hashes`, and `verify-adapter-invariants`.

## Reference Links
- Architecture overview: [ARCHITECTURE.md](../../docs/ARCHITECTURE.md)
- Defensive runtime patterns: [docs/defensive-patterns/README.md](../../docs/defensive-patterns/README.md)
- Native architecture & Tahoe workflow: [docs/NATIVE_ARCHITECTURE.md](../../docs/NATIVE_ARCHITECTURE.md)
- Example community manifests: [flight-card.manifest.json](../../registry/manifests/flight-card.manifest.json), [ai-status-card.manifest.json](../../registry/manifests/ai-status-card.manifest.json), [metric-tile.manifest.json](../../registry/manifests/metric-tile.manifest.json), [activity-feed-item.manifest.json](../../registry/manifests/activity-feed-item.manifest.json), [changelog-entry.manifest.json](../../registry/manifests/changelog-entry.manifest.json), [shortcuts-card.manifest.json](../../registry/manifests/shortcuts-card.manifest.json), [release-banner.manifest.json](../../registry/manifests/release-banner.manifest.json), [pricing-tier.manifest.json](../../registry/manifests/pricing-tier.manifest.json), [api-key-row.manifest.json](../../registry/manifests/api-key-row.manifest.json), [empty-onboarding.manifest.json](../../registry/manifests/empty-onboarding.manifest.json), [webhook-delivery-row.manifest.json](../../registry/manifests/webhook-delivery-row.manifest.json), [env-var-row.manifest.json](../../registry/manifests/env-var-row.manifest.json), [status-incident-card.manifest.json](../../registry/manifests/status-incident-card.manifest.json), [usage-quota-bar.manifest.json](../../registry/manifests/usage-quota-bar.manifest.json), [feature-flag-row.manifest.json](../../registry/manifests/feature-flag-row.manifest.json), [audit-log-entry.manifest.json](../../registry/manifests/audit-log-entry.manifest.json), [member-invite-row.manifest.json](../../registry/manifests/member-invite-row.manifest.json), [session-device-row.manifest.json](../../registry/manifests/session-device-row.manifest.json), [dns-record-row.manifest.json](../../registry/manifests/dns-record-row.manifest.json), [invoice-line-item.manifest.json](../../registry/manifests/invoice-line-item.manifest.json), [deployment-row.manifest.json](../../registry/manifests/deployment-row.manifest.json), [quota-banner.manifest.json](../../registry/manifests/quota-banner.manifest.json), [webhook-secret-card.manifest.json](../../registry/manifests/webhook-secret-card.manifest.json), [release-note-card.manifest.json](../../registry/manifests/release-note-card.manifest.json), [pricing-comparison-row.manifest.json](../../registry/manifests/pricing-comparison-row.manifest.json), [incident-timeline-row.manifest.json](../../registry/manifests/incident-timeline-row.manifest.json), [sla-uptime-strip.manifest.json](../../registry/manifests/sla-uptime-strip.manifest.json), [maintenance-banner.manifest.json](../../registry/manifests/maintenance-banner.manifest.json), [rollback-banner.manifest.json](../../registry/manifests/rollback-banner.manifest.json), [billing-cycle-card.manifest.json](../../registry/manifests/billing-cycle-card.manifest.json), [api-rate-limit-card.manifest.json](../../registry/manifests/api-rate-limit-card.manifest.json)
