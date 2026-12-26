# Monok UI — Shared Native Services & Platform Boundaries (RN + uni-app)

> **Core Distinction**: Separate **data-driven OS services & system presenters** (100% shareable in pure Swift/Kotlin across React Native and uni-app App-UTS) from **arbitrary-children overlay containers** (`<Sheet><PaymentForm /></Sheet>`), which belong to each platform's own rendering tree.

---

## 1. Sharing Matrix

| Capability | Shared Swift/Kotlin Core (`MonokNativeCore`) | RN-Specific (`@monok-ui/react-native` / `rn-native`) | uni-app (`@monok-ui/uni-app`) |
| :--- | :---: | :---: | :---: |
| **Haptics** (Taptic Engine / Android HapticFeedback) | ✅ Shared | Expo Module bridge | App: UTS bridge · MP: `uni.vibrateShort` |
| **System Alert & ActionSheet** | ✅ Shared | Expo Module bridge | App: UTS bridge · MP: `uni.showActionSheet` |
| **Fixed-Data DatePicker / WheelPicker** | ✅ Shared | Expo Module bridge | App: UTS bridge · MP: `<picker>` |
| **MediaPreview** (native image/video lightbox) | ✅ Shared | Expo Module bridge | App: UTS bridge · MP: `uni.previewImage` |
| **Data-Driven Native Sheet** (predefined rows/actions) | ✅ Shared | Expo Module bridge | App: UTS bridge · MP: `<page-container>` |
| **Native Share Sheet** (`http`/`https` validated) | ✅ Shared (`MonokShareService`) | Expo Module bridge (`presentShare`) | App: UTS bridge · MP: `open-type="share"` |
| **Privacy-Aware Clipboard** (`isSensitive`, `localOnly`, silent `hasString`) | ✅ Shared (`MonokClipboardService`) | Expo Module bridge (`createNativeClipboardService`) | App: UTS bridge · MP: `uni.setClipboardData` |
| **Biometric Authentication** (`LAContext` / `BiometricPrompt`, lockout-safe) | ✅ Shared (`MonokBiometricService`) | Expo Module bridge (`createNativeBiometricService`) | App: UTS bridge (`biometricAuthenticate`) |
| **Safe External Linking** (`https:` + `*.domain` allowlist, anti-spoof) | ✅ Shared (`MonokLinkingService`) | Expo Module bridge (`openSafeExternalUrl`) | App: UTS bridge (`openExternalUrl`) |
| **Network Reachability** (`NWPathMonitor` / `NetworkCapabilities`, `unvalidated`/`metered`) | ✅ Shared (`MonokNetworkService`) | Expo Module bridge (`getNativeNetworkSnapshot`) | App: UTS bridge (`getNetworkSnapshot`) |
| **Ref-Counted KeepAwake** (`isIdleTimerDisabled` / `FLAG_KEEP_SCREEN_ON`, tag leases) | ✅ Shared (`MonokKeepAwakeService`) | Expo Module bridge (`createNativeKeepAwakeService`) | App: UTS bridge · MP: `uni.setKeepScreenOn` |
| **Screen Orientation Lock** (`UIInterfaceOrientationMask` / `ActivityInfo.SCREEN_ORIENTATION_*`) | ✅ Shared (`MonokOrientationService`) | Expo Module bridge (`createNativeOrientationService`) | App: UTS bridge (graceful `preferenceOnly` fallback) |
| **Power & Thermal Telemetry** (`ProcessInfo` / API 29 `PowerManager` graded blur fallback) | ✅ Shared (`MonokDeviceStateService`) | Expo Module bridge (`getNativeDevicePowerThermalSnapshot`) | App: UTS bridge (`getDevicePowerThermalSnapshot`) |
| **Screen Brightness Boost/Restore** (`UIScreen.brightness` / `BRIGHTNESS_OVERRIDE_NONE`) | ✅ Shared (`MonokBrightnessService`) | Expo Module bridge (`createNativeBrightnessService`) | App: UTS bridge · MP: `uni.setScreenBrightness` |
| **BCP-47 Locale, RTL & 24h Clock** (`Locale.current` / `Locale.getDefault()`) | ✅ Shared (`MonokLocaleService`) | Expo Module bridge (`getNativeLocaleSnapshot`) | App: UTS bridge (`getLocaleSnapshot`) |
| **Screen Security / Capture Detection** (`UIScreen.isCaptured` / `FLAG_SECURE`, tag leases) | ✅ Shared (`MonokScreenSecurityService`) | Expo Module bridge (`createNativeScreenSecurityService`) | App: UTS bridge (`acquireScreenSecurity`/`releaseScreenSecurity`/`isScreenCaptured`) |
| **App Version, Build, Channel & Semver** (`Bundle.main` / `PackageManager` API 28+ `longVersionCode`) | ✅ Shared (`MonokAppMetaService`) | Expo Module bridge (`getNativeAppMetaSnapshot`) | App: UTS bridge · MP: `uni.getAccountInfoSync` |
| **Battery Level, Charging & Low-Battery Flag** (`UIDevice` / `ACTION_BATTERY_CHANGED`) | ✅ Shared (`MonokBatteryService`) | Expo Module bridge (`getNativeBatterySnapshot`) | App: UTS bridge · MP: `uni.getBatteryInfoSync` |
| **SHA-256 Digest, UUID v4 & CSPRNG Hex** (`CryptoKit` / `MessageDigest` + `SecureRandom`) | ✅ Shared (`MonokCryptoService`) | Expo Module bridge (`createNativeCryptoService`) | App: UTS bridge · Web: `crypto.randomUUID()` fallback |
| **Device Info & Form Factor** (`targetEnvironment(simulator)` / `Build.FINGERPRINT`) | ✅ Shared (`MonokDeviceInfoService`) | Expo Module bridge (`getNativeDeviceInfoSnapshot`) | App: UTS bridge · MP: `uni.getDeviceInfo()` |
| **OS Accessibility Preferences** (`UIAccessibility` / `AccessibilityManager` + `fontScale`) | ✅ Shared (`MonokAccessibilityService`) | Expo Module bridge (`getNativeAccessibilitySnapshot`) | App: UTS bridge · Web: `prefers-reduced-motion` |
| **Soft-Keyboard IME Insets** (`UIResponder.keyboardFrameEndUserInfoKey` / API 30 `WindowInsets.Type.ime()`) | ✅ Shared (`MonokKeyboardService`) | Expo Module bridge (`getNativeKeyboardInsetSnapshot`) | App: UTS bridge · MP: `uni.onKeyboardHeightChange` |
| **Read-Only Permission Status** (zero prompts, zero external SDKs) | ✅ Shared (`MonokPermissionStatusService`) | Expo Module bridge (`getNativePermissionStatus`) | App: UTS bridge · MP: `uni.getAppAuthorizeSetting` |
| **Safe Deep-Link URI Parser** (scheme allowlist, anti-traversal) | ✅ Shared (`MonokDeepLinkParserService`) | Expo Module bridge + JS (`parseSafeDeepLink`) | App: UTS bridge · MP/Web: pure parser |
| **Storage Key/Size/TTL Envelope Validator** (zero MMKV/SQLite) | ✅ Shared (`MonokStorageEnvelopeService`) | Expo Module bridge + JS (`validateStorageEnvelope`) | App: UTS bridge · MP/Web: pure validator |
| **WCAG 2.1 Contrast Checker** (`0.04045` threshold, ink picker) | ✅ Shared (`MonokContrastService`) | Expo Module bridge + JS (`getNativeContrastReport`) | App: UTS bridge · Web: pure formula |
| **Strict ISO-8601 Date Validator** (leap-year, zero rollover) | ✅ Shared (`MonokDateFormatService`) | Expo Module bridge + JS (`parseStrictIsoDate`) | App: UTS bridge · MP/Web: pure parser |
| **PII & Secret Privacy Masker** (`maskLast4`, `maskEmail`, `maskSecret`) | ✅ Shared (`MonokPrivacyMaskService`) | Expo Module bridge + JS (`maskPrivacyValue`) | App: UTS bridge · MP/Web: pure masker |
| **URL Slug & Safe Filename Sanitizer** (`slugify`, `sanitizeFilename`) | ✅ Shared (`MonokSlugService`) | Expo Module bridge + JS (`slugifyText`/`sanitizeSafeFilename`) | App: UTS bridge · MP/Web: pure sanitizer |
| **OWASP Formula-Safe CSV Serializer** (`escapeCell`, `serializeRow`) | ✅ Shared (`MonokCsvEscapeService`) | Expo Module bridge + JS (`escapeSafeCsvCell`) | App: UTS bridge · MP/Web: pure escaper |
| **Humanized Millisecond Duration** (`formatMs`) | ✅ Shared (`MonokDurationService`) | Expo Module bridge + JS (`formatNativeDurationMs`) | App: UTS bridge · MP/Web: pure formatter |
| **SemVer 2.0.0 Precedence Comparator** (`parse`, `compare`) | ✅ Shared (`MonokSemverService`) | Expo Module bridge + JS (`compareNativeSemver2`) | App: UTS bridge · MP/Web: pure comparator |
| **RFC 9110 `Retry-After` Parser** (`parseDeltaSeconds`) | ✅ Shared (`MonokRetryAfterService`) | Expo Module bridge + JS (`parseNativeRetryAfterSeconds`) | App: UTS bridge · MP/Web: pure parser |
| **RFC 6901 JSON Pointer Guard** (`escapeToken`, `unescapeToken`, `parse`) | ✅ Shared (`MonokJsonPointerService`) | Expo Module bridge + JS (`parseNativeJsonPointer`) | App: UTS bridge · MP/Web: pure parser |
| **RFC 4648 Base64URL UTF-8 Codec** (`encodeUtf8`, `decodeUtf8`) | ✅ Shared (`MonokBase64UrlService`) | Expo Module bridge + JS (`encodeNativeBase64UrlUtf8`) | App: UTS bridge · MP/Web: pure codec |
| **RFC 9110 HTTP Header & Cache-Control Parser** (`isValidHeaderName`, `isValidHeaderValue`, `parseCacheControlMaxAge`) | ✅ Shared (`MonokHttpHeaderService`) | Expo Module bridge + JS (`parseNativeCacheControlMaxAge`) | App: UTS bridge · MP/Web: pure parser |
| **RFC 9110 ETag & `If-None-Match` Matcher** (`parse`, `matchesWeak`, `matchesIfNoneMatch`) | ✅ Shared (`MonokETagService`) | Expo Module bridge + JS (`matchesNativeIfNoneMatch`) | App: UTS bridge · MP/Web: pure matcher |
| **RFC 9110 Media Type (MIME) Inline Guard** (`parse`, `isSafeInline`) | ✅ Shared (`MonokMimeService`) | Expo Module bridge + JS (`isNativeSafeInlineMime`) | App: UTS bridge · MP/Web: pure guard |
| **RFC 9110 `Accept-Language` Negotiator** (`parse`, `negotiate`) | ✅ Shared (`MonokAcceptLanguageService`) | Expo Module bridge + JS (`negotiateNativeLanguage`) | App: UTS bridge · MP/Web: pure negotiator |
| **W3C Safe `Origin` Triple Matcher** (`parse`, `isAllowed`) | ✅ Shared (`MonokOriginService`) | Expo Module bridge + JS (`isNativeAllowedOrigin`) | App: UTS bridge · MP/Web: pure matcher |
| **W3C CSP Level 3 Policy Auditor** (`auditFindings`, `isStrictSafe`) | ✅ Shared (`MonokCspPolicyService`) | Expo Module bridge + JS (`isNativeStrictSafeCsp`) | App: UTS bridge · MP/Web: pure auditor |
| **RFC 9110 Single Byte-Range Parser** (`parse`) | ✅ Shared (`MonokRangeHeaderService`) | Expo Module bridge + JS (`parseNativeByteRange`) | App: UTS bridge · MP/Web: pure parser |
| **RFC 8288 Web Linking (`Link:`) Parser** (`parse`, `nextPageUrl`) | ✅ Shared (`MonokLinkHeaderService`) | Expo Module bridge + JS (`getNativeNextLinkUrl`) | App: UTS bridge · MP/Web: pure parser |
| **RFC 9110 `Accept-Encoding` Negotiator** (`parse`, `negotiate`) | ✅ Shared (`MonokEncodingService`) | Expo Module bridge + JS (`negotiateNativeEncoding`) | App: UTS bridge · MP/Web: pure negotiator |
| **RFC 6797 `Strict-Transport-Security` Auditor** (`parse`, `isPreloadEligible`) | ✅ Shared (`MonokHstsService`) | Expo Module bridge + JS (`isNativeHstsPreloadEligible`) | App: UTS bridge · MP/Web: pure auditor |
| **RFC 9110 `Vary:` Header Parser & Merger** (`parse`, `merge`) | ✅ Shared (`MonokVaryService`) | Expo Module bridge + JS (`mergeNativeVaryHeaders`) | App: UTS bridge · MP/Web: pure merger |
| **RFC 9110 HTTP Status Classifier** (`statusClass`, `isRetryable`) | ✅ Shared (`MonokHttpStatusService`) | Expo Module bridge + JS (`isNativeRetryableHttpStatus`) | App: UTS bridge · MP/Web: pure classifier |
| **Simple Text Native Toast** | ✅ Shared | Expo Module bridge | App: UTS bridge · MP: `uni.showToast` |
| **Arbitrary-Children `<Sheet>` / `<Dialog>`** | ❌ (not over JSON bridge) | RN tree + Gesture Handler + Reanimated UI thread | App-Vue: WebView container · MP: single page `OverlayHost` (`<page-container>` + `<root-portal>`) |
| **Inline Native Views** (`ContextMenu` anchor, `SquircleView`) | ❌ (layout engines incompatible) | Deferred RN-only Fabric views | Vue + CSS / MP native tags |

---

## 2. Repository Layout (Source-Shared First)

During initial milestones, share versioned Swift/Kotlin source directly via build packaging into both bridges (deferring XCFramework / Maven binary registries until APIs stabilize):

```text
native/
├── ios/Sources/MonokNativeCore/       # Pure Swift (UIKit / SwiftUI), zero RN or UTS imports
├── android/src/main/kotlin/monok/     # Pure Kotlin (Android View / Material 3), zero RN or UTS imports
└── bridges/
    ├── rn-native/                     # @monok-ui/rn-native (Expo Modules API, autolinked)
    └── uni-native/                    # uni_modules/monok-native-services (UTS hybrid plugin)
```

**Single Ownership Rule**: Marketplace visual components MUST NEVER bundle private copies of `MonokNativeCore`. Visual components declare `nativeCapabilities` (`required` / `optional` + `fallback`) in `monok.manifest.json`, resolved once at the app level to prevent CocoaPods/Swift symbol and Kotlin class collisions.

---

## 3. Native Protocol Rules

1. **Three-Phase Controlled Dismissal**: Native overlays distinguish `requestClose`, `willDismiss`, and `didDismiss`, tagged with a unique `presentationId`. When business logic may block dismissal (e.g. unsaved form), disable interactive OS dismiss natively until JS explicitly approves.
2. **Capability-Based Renderer Selection**: `renderer="auto"` evaluates `RendererCapabilities` (`arbitraryChildren`, `customDetents`, `customHeader`, `controlledDismiss`, `customTheme`) alongside OS/device support and locks the chosen renderer for the lifetime of an open overlay.
3. **Graded Fallback**: Visual, motion, and performance features degrade automatically (`Liquid Glass → translucent solid`); functional or controlled-semantic downgrades are never silent.
4. **Theme Injection (`NativeThemePayload`)**: Active Design Pack tokens serialize compactly (`mode`, `isDark`, `canvas`, `surface`, `fgPrimary`, `actionBackground`, `radiusCard`) so native sheets, alerts, and pickers match Monok's theme.
5. **120Hz RN Gesture Rule**: Continuous gesture drag runs strictly on the UI thread (Reanimated shared values / `Animated`). Core FSM only receives discrete lifecycle transitions (`DRAG_START`, `DISMISS`, `SNAP`), never per-frame `setState`.

---

## 4. macOS Tahoe Local Verification Workflow

- **First two native milestones (P2)**: Validate **`Haptics`** and **data-driven `NativeActionSheet`** end-to-end across Swift/Kotlin shared source → Expo Dev Client (`apps/rn-playground`) + uni-app UTS (`apps/uni-playground`) before expanding to `DatePicker`.
- **Live Tahoe Verification Status (2026-12-26, Wave 68)**:
  - Host: macOS Tahoe `26.7.2` (`x86_64`), `Swift 6.3.3`, `Xcode 26.6`, `iPhoneSimulator26.5.sdk`, Temurin JDK `17.0.21.1`, `kotlinc` + `android-36/android.jar` (persistent checkouts at `~/Projects/monok-ui-native` and `~/Projects/monok-ui-native-android`).
  - **38 shared `MonokNativeCore` modules** (zero RN/UTS/AndroidX/Play-Core/MMKV imports): `ThemePayload`, `Haptics`, `ActionSheet`, `Alert`, `Toast`, `DatePicker` (`.date`/`.time`/`.datetime`), `WheelPicker`, `MediaPreview`, `Share`, `Clipboard`, `Biometric`, `Linking`, `Network`, `KeepAwake`, `Orientation`, `DeviceState`, `Brightness`, `Locale`, `ScreenSecurity`, `AppMeta`, `Battery`, `Crypto`, `DeviceInfo`, `Accessibility`, `Keyboard`, `PermissionStatus`, `DeepLinkParser`, `StorageEnvelope`, `Contrast`, `DateFormat`, `PrivacyMask`, `Slug`, `CsvEscape`, `Duration`, `Semver`, `RetryAfter`, `JsonPointer`, and **`Base64Url`** (RFC 4648 unpadded UTF-8 codec).
  - **Verified iOS**: `swift test` passed **39/39** unit tests (0.017s, warning-free Swift 6); `xcodebuild -scheme MonokNativeCore -destination 'generic/platform=iOS Simulator' build` succeeded (`** BUILD SUCCEEDED **`).
  - **Verified Android**: `kotlinc -jvm-target 17 -Werror -cp android-36/android.jar` passed with zero warnings; standalone JDK 17 JVM suite passed **224/224** assertions (`KOTLIN_JVM_RUNTIME_TESTS_PASSED=224`, incl. `Base64UrlService` #38 parity).
  - **Verified Bridges**: `@monok-ui/rn-native` exposes **38/38** core modules (**34/34** Vitest tests); `monok-native-services` UTS plugin mirrors **38/38** core modules across `app-ios`, `app-android`, `mp-weixin`, and `web`.
  - **Pending before `stable`**: Physical iPhone/iPad & Android API 26–36 runtime validation (Tahoe lacks nested virtualization `kern.hv_support = 0`), full Expo/Gradle linking, and HBuilderX UTS build.
