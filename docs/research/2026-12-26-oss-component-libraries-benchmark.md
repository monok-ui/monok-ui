# Open-Source Component Library Benchmark (2026-12-26)

Primary-source ecosystem benchmark comparing leading open-source UI libraries across **Web Headless Primitives**, **Copy-Paste Registries**, **React Native**, **uni-app / Mini-Programs**, and **AI / Agent UI** — directly informing Monok UI's component roadmap and interaction-craft bar.

> **Scope Reminder**: Charts / data visualization engines and rich-text (WYSIWYG) editors remain explicitly **out of scope** for Monok UI.

---

## 1. Benchmark Matrix

| Ecosystem | Representative OSS Projects | Key Strengths to Adopt | Gaps Monok UI Exploits |
| :--- | :--- | :--- | :--- |
| **Web Headless Primitives** | **Base UI 1.0**, **Radix UI**, **React Aria (Adobe)**, **Ark UI / Zag.js** | WAI-ARIA rigor, `data-scope`/`data-part` contracts (Zag.js), native `Combobox`/`NumberField` (Base UI), strict IME `isComposing` guards (Base UI), RTL & roving tabindex (React Aria) | Base UI/Radix/React Aria are React-only; none bundle an open multi-design-language marketplace with RN + uni-app |
| **Web Registry & Craft Motion** | **shadcn/ui**, **Vaul**, **Sonner**, Magic UI | Declarative CLI registry + blocks; **Vaul** snap points + velocity-based dismiss + scale-behind; **Sonner** 3D stacked Y/scale depth + hover expand + swipe velocity (`dist >= thresh \|\| vel > 0.11 px/ms`) + `Alt+T` + `visibilitychange` timer pause | Closed to Tailwind/React web; no Swift/Kotlin shared native service layer |
| **React Native / Expo** | **Tamagui**, **Gluestack UI**, **HeroUI Native**, **React Native Reusables** | Build-time optimization awareness, Reanimated UI-thread springs, code-ownership distribution model | Weak or absent WeChat Mini-Program / uni-app story; single design language bias |
| **uni-app / Mini-Programs** | **Wot Design Uni (`wd-*` / `wot-ui`, 80+ components)** | Vue 3 + TS `easycom` DX, `wd-calendar` / `wd-calendar-view`, `wd-index-bar`, `wd-swipe-action`, `wd-picker`, `wd-config-provider`, `wd-root-portal` | Weak React / RN parity; rarely offers AI-native MCP/Skills discovery |
| **AI / Agent UI** | **Vercel AI Elements** (shadcn AI registry), **assistant-ui**, **CopilotKit** | Auto-resizing multimodal `PromptComposer`, collapsible `Reasoning` / `ChainOfThought`, multi-state `ToolCall`, **human-in-the-loop tool `ApprovalBanner`** (`Approve`/`Reject`), smooth `StreamingText` | React/Tailwind web only; lacks unified RN + mini-program agent primitives |

---

## 2. Concrete Craft & Bug Findings Against Monok UI

Auditing our current `packages/*` and `native/*` against the benchmark surfaced 5 high-impact quality gaps:

1. **IME Composition Safety (Base UI standard)** — *`bug` (`MUI-P-003`)*
   - Pressing `Enter` or `Escape` during Chinese/Japanese/Korean IME composition (`event.isComposing || event.keyCode === 229`) currently fires submit/select/dismiss prematurely in `CommandPalette`, `PromptComposer`, `Select`, and `Input`.
2. **Sonner-Grade `ToastQueue` & `ToastViewport`** — *`bug` (`MUI-P-004`)*
   - Missing `visibilitychange` (`document.hidden`) auto-dismiss pause, hover-to-expand stacked depth offsets, velocity-aware swipe dismiss (`distance >= 48 || velocity > 0.11 px/ms`), and `Alt+T` focus shortcut.
3. **Live Native Verification on macOS Tahoe (`Xcode 26.6` / `Swift 6.3.3`)** — *`bug` (`MUI-P-002`)*
   - `native/ios/Sources/MonokNativeCore` has never been compiled by Swift/Xcode yet; strict Swift 6 concurrency and UIKit iOS Simulator build verification must run live.
4. **Vaul-Style Sheet Snap Points & Non-Accidental `AlertDialog`** — *`fr` (`MUI-P-005`)*
   - Add pure velocity + snap-point resolution (`snapPoints`, `snapToSequentialPoint`, `velocityThreshold`), `AlertDialog` (`role="alertdialog"`, locked outside click), and `DropdownMenu` (`@monok/menu@1` with arrow/Home/End/typeahead).
5. **uni-app Vue 3 SFCs, `IndexBar`, & Light DOM WC Parity** — *`fr` (`MUI-H-001`..`MUI-H-004`)*
   - Following Wot Design Uni's DX, ship ready-to-use `easycom`-compatible Vue 3 SFCs (`mk-button.vue`, `mk-switch.vue`, `mk-checkbox.vue`, `mk-sheet.vue` using single `<page-container>` `OverlayHost`, `mk-action-sheet.vue`), an `IndexBar` jump helper, and expand non-destructive Light DOM WC (`tabs`, `accordion`, `checkbox`).

---

## 3. High-Priority New Components Selected from Benchmark

### Batch A — Overlays, Forms & Navigation (Web + Core)
- `AlertDialog` (destructive confirmation, non-accidental backdrop lock)
- `DropdownMenu` (menu roving focus, typeahead, outside-click, focus restore)
- `Combobox` (IME-safe searchable select + empty state)
- `Textarea` (auto-resize + char counter)
- `ToggleGroup` (single/multiple toolbar)
- `RadioCard` (sculpted selectable plan/option cards)
- `SearchBar` (clearable search + shortcut chip)
- `Tag` / `Chip` (removable/selectable tags)
- `Calendar` (keyboard grid Arrow/Home/End/PageUp/PageDown, single & range)

### Batch B — AI / Agent UI v2 & Productivity SaaS
- `StreamingText` (chunk reveal + blinking cursor + `prefers-reduced-motion`)
- `ApprovalBanner` (human-in-the-loop tool call approval: Approve / Reject)
- `ModelPicker` (grouped model selector)
- `ChainOfThought` (multi-step reasoning trace timeline)
- `DataTable` (lightweight sortable/selectable headless wrapper — zero charts!)
- `ScrollArea` (clean sculpted scroll container)

### Batch C — Consumer Mobile, uni-app & RN Native
- `ActionSheet` (unified JS/native wrapper delegating to `MonokNativeCore` / `uni.showActionSheet` / Web sheet)
- `FloatingDock` / `CapsuleTabBar` (sculpted consumer navigation dock)
- `TicketCard` / `BoardingPass` (reference pass layout with perforated divider)
- `SheetSnap` (Vaul-inspired snap-point + velocity math helper shared by Web & RN)
- `IndexBar` (Wot Design Uni–inspired alphabetical jump index helper for MP/RN/Web)
- Real **uni-app Vue 3 SFC** templates under `packages/mp/sfc/`

---

## 4. Sources Consulted
- shadcn/ui component registry & blocks (`https://ui.shadcn.com/`)
- Base UI primitives & IME handling (`https://base-ui.com/`)
- Radix UI / React Aria / Ark UI / Zag.js cross-framework comparisons
- Vaul drawer snap points & Sonner toast stacking/velocity patterns
- Wot Design Uni (`https://wot-ui.cn/`) Vue 3 / uni-app component taxonomy
- Vercel AI Elements, assistant-ui, and CopilotKit agent UI patterns
