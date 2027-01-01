# Agent Note: Shared Native Services, Platform Rendering Boundaries & Subpath Modularity

Status: archived — the native services exist as described in [docs/NATIVE_ARCHITECTURE.md](../../../../docs/NATIVE_ARCHITECTURE.md). The parts on uni-app and Web Components no longer apply

Updated by [independent styles and feature components](../../implemented/architecture/2027-01-02-independent-styles-and-feature-components.md): works may now add native views for React Native, and uni-app and Web Components are put off. The code has not changed yet.

## Problem

Monok UI aims to support real OS-native implementations for both **React Native** and **uni-app**, while also reaching broader Web frameworks (Angular, Svelte, Solid, Astro) without exploding maintenance cost or hitting WeChat Mini-Program's 2 MB package cap.

Architectural stress-testing revealed four critical boundaries:
1. A native `UISheetPresentationController` or Android `BottomSheetDialog` cannot receive arbitrary React/Vue component trees (`<Sheet><PaymentForm /></Sheet>`) across a serializable JSON bridge—especially in uni-app App-Vue where UI lives inside a WebView.
2. Native interactive dismissal can race with JS controlled `open={true}` (e.g., unsaved form confirmation).
3. Light DOM Web Components lack Shadow DOM `<slot>` projection and break framework SSR Hydration (e.g., Angular `NG0500`) if they relocate framework-owned child nodes.
4. Declaring blanket `"sideEffects": false` strips CSS/WXSS and WC registrations during bundling; global `px → rpx` destroys tactile sizing precision; WeChat MP allows at most one `<page-container>` per page.

## Proposal

### 1. Native Sharing Boundary (Data-Driven OS Services vs. Arbitrary-Children Containers)
- **Shared Swift/Kotlin Core (`native/ios/Sources/MonokNativeCore`, `native/android/...`)**: Strictly scoped to **data-driven native services and system presenters** that do not require hosting arbitrary React/Vue child trees:
  - `Haptics` (iOS Taptic Engine / Android HapticFeedback)
  - System `Alert` & `ActionSheet` (`UIAlertController` / Material Dialog)
  - Fixed-data `DatePicker` / `WheelPicker`
  - `MediaPreview`
  - Data-driven `NativeSheet` (predefined native options/sections)
  - Simple text `NativeToast` (defer global multi-Window `UIWindow` toast)
- **Source-shared first**: During early milestones, package the same versioned Swift/Kotlin source into `@monok-ui/rn-native` (Expo Modules) and `uni_modules/monok-native-services` (UTS hybrid build) via build scripts rather than maintaining XCFramework + Maven binary pipelines prematurely.
- **Arbitrary-children containers (`<Sheet><Form /></Sheet>`, custom `Toast`)**: Owned by each platform's rendering tree:
  - Web: Portal + `OverlayManager` + CSS
  - RN: React tree + Gesture Handler + Reanimated UI-thread worklets (optional dedicated RN Fabric native host later, separate from shared core)
  - uni-app App-Vue: Current WebView container (avoid cross-WebView native sheet hacks)
  - WeChat MP: Single page-level `OverlayHost` coordinating `<page-container>` (respecting the 1-per-page limit) and `<root-portal>`, with Skyline `worklet` as progressive enhancement.
- **RN-exclusive inline Fabric views** (`ContextMenu` anchor, optional `SquircleView` / native `Switch` / `Slider`) stay strictly in `@monok-ui/rn-native` and are deferred past initial validation.

### 2. Three-Phase Native Controlled Dismissal & Capability Negotiation
- Split native dismiss lifecycle into `requestClose` → `willDismiss` → `didDismiss`, tagged with a per-open `presentationId` to prevent stale close callbacks from closing a newly reopened sheet. When business confirmation is required, disable interactive OS dismissal natively until JS allows it.
- Upgrade `renderer="auto"` to check explicit `RendererCapabilities` (`arbitraryChildren`, `customDetents`, `customHeader`, `controlledDismiss`, `customTheme`) and lock the selected renderer for the duration of an open overlay.
- Register optional native drivers explicitly rather than top-level static imports so missing native modules never break bundling.

### 3. Two-Tier Adapter Governance With Explicit Light DOM WC Boundaries
- **Tier 1 (First-class official adapters)**: React Web, Vue Web, React Native, uni-app (explicitly modeled per sub-target: H5, MP-Weixin WebView/Skyline, MP-Alipay, App-Vue iOS/Android).
- **Tier 2 (Compatibility layer)**: Light DOM Web Components (`@monok-ui/wc`) strictly for low-to-medium complexity primitives (`Badge`, `Card`, `Button`, `Switch`, `Checkbox`, `Progress`, `Tabs`, `Accordion`) under strict DOM-ownership rules: **WC enhances existing markup and events without moving, deleting, or rewriting framework-owned child nodes**. Do not promise transparent WC coverage for `Select`, `Combobox`, `DataTable`, or complex `Form`.

### 4. Subpath Modularity, Mini-Program Hygiene & Packaging
- Every package exposes per-component subpaths (`@monok-ui/core/dialog`, `@monok-ui/react/dialog`, `@monok-ui/styles/web/dialog.css`, `@monok-ui/styles/mp/dialog.wxss`).
- Preserve side effects explicitly:
  `"sideEffects": ["**/*.css", "**/*.wxss", "**/register.js", "**/register.mjs"]`.
- Separate WC class imports (`@monok-ui/wc/switch`) from browser registration (`@monok-ui/wc/switch/register`), guarding `HTMLElement` in SSR.
- Do not globally convert `px → rpx` or set `virtualHost: true` blindly on every uni-app component; enable `virtualHost` selectively on layout/leaf wrappers and declare `styleIsolation` explicitly.
- Separate static component layout from dynamic theme tokens so bundles never duplicate static styles across 6 theme permutations.

## Alternatives considered

### Sharing inline native Views across RN Fabric and uni-app App-Vue
Rejected because RN Fabric requires Yoga C++ measurement and React child view mounting, while uni-app App-Vue renders in a WebView where inline native views suffer scroll lag, z-index clipping, and inability to wrap Vue slots cleanly.

### Promising Light DOM WC covers all 72 components for Angular / Svelte / Solid
Rejected because moving slotted child nodes without Shadow DOM causes Angular hydration mismatches (`NG0500`) and breaks framework template reactivity on complex list/select/form widgets.

### Starting native validation with full `NativeSheet` + `NativeDatePicker` + `ToastWindow`
Rejected as too high-risk before proving the build pipeline. Validate `Haptics` + data-driven `NativeActionSheet` first on the local macOS Tahoe Xcode environment.

## Acceptance criteria

- `MonokNativeCore` compiles cleanly in Swift (`xcodebuild` / `swift test` on macOS Tahoe) and Kotlin, and bridges both `Haptics` and data-driven `ActionSheet` into RN Expo Dev Client and uni-app UTS.
- Controlled `Sheet` with `open={true}` rejection never desynchronizes native visibility from JS state.
- Importing a single component subpath (`@monok-ui/react/button` + `button.css`) pulls zero unrelated components and preserves CSS/WXSS under production bundling.
- WeChat MP playground validates final uploaded subpackage sizes, `styleIsolation`, dark-mode runtime sync, and single `page-container` coordination.

## Risks

- **Simulator vs physical device gap**: macOS Tahoe VM validates Swift compilation and iOS Simulator behavior, but 120Hz frame pacing, real Taptic Engine feel, physical keyboard quirks, and low-end Android performance still require physical device verification.
- **Cross-MP vendor divergence**: WeChat, Alipay, and Douyin mini-programs differ in `<root-portal>` and Skyline support; target WeChat MP + H5 + App-Vue first before expanding MP vendor parity.
