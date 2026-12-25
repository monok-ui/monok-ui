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
- **Live Tahoe Verification Status (2026-12-26)**:
  - Host: macOS Tahoe `26.7.2` (`x86_64`), `Swift 6.3.3`, `Xcode 26.6`, `iPhoneSimulator26.5.sdk` (persistent checkout at `~/Projects/monok-ui-native`).
  - `MonokNativeCore` expanded with `MonokAlertService` (`.alert` destructive/cancel presenter) and `MonokToastService` (`NativeToastMessage` + bounded thread-safe `MonokToastQueue`), plus pre-present `UIAdaptivePresentationControllerDelegate` ordering fix in `MonokActionSheetService.swift`.
  - **Verified**: `swift test` passed **6/6** unit tests (0.003s); `xcodebuild -scheme MonokNativeCore -destination 'generic/platform=iOS Simulator' build` succeeded for universal **`arm64 + x86_64`**. `swift-ios-core` upgraded honestly to `preview` in [`registry/manifests/native-services.manifest.json`](../registry/manifests/native-services.manifest.json).
  - **Pending**: Physical iPhone verification (required before `stable`), Android SDK / Gradle compilation (Tahoe lacks nested virtualization `kern.hv_support = 0`), and HBuilderX UTS compilation.
