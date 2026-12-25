# Open-Source Component Library Benchmark — Wave 4 (2026-12-26)

Expanding the initial Wave 1 benchmark ([`2026-12-26-oss-component-libraries-benchmark.md`](./2026-12-26-oss-component-libraries-benchmark.md)) across **Chinese mobile/mini-program flagships** (**Vant 4**, **TDesign Mobile**, **NutUI 4**) and **modern Web accessibility leaders** (**Bits UI / Svelte 5**, **Ariakit**, **Mantine v8**, **HeroUI**, **Base UI 1.0**, **React Aria**).

> **Scope Reminder**: Charts / data visualization engines and rich-text (WYSIWYG) editors remain explicitly **out of scope**.

---

## 1. Wave 4 Ecosystem Findings

| Library | Standout Components / Patterns | Adopted into Monok UI Wave 4 |
| :--- | :--- | :--- |
| **Vant 4** (Youzan) | `CountDown` (ms-accurate timer), `FloatingPanel` (multi-detent sheet), `FloatingBubble` (draggable edge button), `Signature`, `SubmitBar` | `CountDown` (`@monok/countdown@1` zero-DOM machine + React/Vue/MP SFC), `mk-count-down.vue` |
| **TDesign Mobile** (Tencent) | `NoticeBar` (dismissible alert/marquee bar), `Result` (success/error/info/empty page), `Watermark` (CSS repeating anti-screenshot layer), `Fab` (expandable floating action menu), `Indexes`, `ImageViewer` | `NoticeBar`, `Result`, `Watermark` (zero-canvas SVG data-URI), `Fab`, RN `NoticeBar`/`Result`, MP `mk-notice-bar.vue`/`mk-result.vue` |
| **NutUI 4** (JD) | `Price` (currency symbol + large integer + small decimal + tabular nums), `InfiniteLoading`, `Category` dual-pane | `Price` (React/Vue/MP `mk-price.vue`/RN) |
| **Bits UI (Svelte 5)** | Snippet-based composition avoiding wrapper `<div>` soup, inert backgrounds, APG keyboard loops | Light DOM WC expansions (`mk-wc-dialog`, `mk-wc-slider`, `mk-wc-tooltip`, `mk-wc-rating`) with zero Shadow DOM encapsulation barriers |
| **Ariakit (React)** | Decoupled typed input vs committed selection, composite widget navigation, `aria-inert` stack safety | FormField unified `aria-invalid`/`aria-errormessage`/`aria-describedby` wrapper, Angular CVA + Signals parity |
| **Mantine v8** | Styles API inner-slot attribute piercing, built-in submenu keyboard navigation | Sculpted Solid `wave4.css`, expanded `Editorial` & `Liquid Glass` Design Packs sharing identical `data-scope`/`data-part` contracts |
| **Base UI 1.0 / React Aria / HeroUI** | `ContextMenu` (right-click + long-press), `HoverCard` / `PreviewTrigger` (open/close delays), `FileTrigger` + `DropZone` (`FileUpload`), `AvatarGroup` (`+N` overflow), `CopyButton` | `@monok/hover-card@1`, `@monok/context-menu@1`, `@monok/file-upload@1`, React/Vue `HoverCard`, `ContextMenu`, `FileUpload`, `AvatarGroup`, `CopyButton`, `Timeline`, `FormField` |

---

## 2. Live Native Tooling Discovery (macOS Tahoe)

Re-auditing macOS Tahoe (`26.7.2`) confirmed that beyond `Xcode 26.6` / `Swift 6.3.3` / `iPhoneSimulator26.5.sdk`, the VM also ships **Temurin JDK 17** and **Android SDK `platforms;android-35/36/36.1/37.0` + `build-tools;35/36/37`**. Although nested virtualization (`kern.hv_support = 0`) blocks running an Android Emulator inside the VM, **real Kotlin/Android bytecode compilation of `native/android/src/main/kotlin/monok/core/` IS possible** once Gradle or `kotlinc` is present! Wave 4 (`MUI-P-014`) verifies `monok.core` against real `android.jar` and expands both iOS & Android cores with `Alert`, `Toast`, and `DatePicker` contracts.

---

## 3. Multi-Framework Parity Gap Closed in Wave 4

- **Angular 17–19 Signals (`@monok-ui/angular`)**: Previously 6 components (`Button`, `Switch`, `Checkbox`, `Input`, `Dialog`, `Tabs`). Wave 4 brings Angular closer to Tier-1 parity with `Accordion`, `Slider`, `Select`, `NumberInput`, `SegmentedControl`, `AlertDialog`, `Progress`, and `Rating` (with `ControlValueAccessor` on form controls).
- **React Native (`@monok-ui/react-native`)**: Previously 7 components (`Button`, `Switch`, `Sheet`, `Tabs`, `LivePill`, `SegmentedControl`, `ToolCallCard`, `HoldToConfirm`). Wave 4 adds `Checkbox`, `Input`, `Badge`, `Card`, `Progress`, `Rating`, `NoticeBar`, `Result`, `Price`, and unified `ActionSheet` (delegating to optional native service driver with pure-JS Sculpted Solid fallback).
- **Design Pack Ecosystem**: `Editorial` and `Liquid Glass` expand from 1–3 components to full cross-component Design Packs (`card`, `tabs`, `accordion`, `input`, `badge`, `dialog`, `toast`, `dock`, `pill`, `alert-dialog`).
