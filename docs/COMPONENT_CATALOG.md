# Monok UI — Open Marketplace Catalog & Validation Roadmap

> **Open Catalog Philosophy**: Monok UI is an **open, sparsely-populated component marketplace**, not a closed monolithic component list. Components, Design Packs, and Platform Implementations evolve independently and declare per-target maturity (`Stable | Preview | Experimental | Native enhancement | Planned | N/A`).
>
> **Explicitly Out of Scope**: Charts / data visualization engines and rich-text (WYSIWYG) editors.

---

## 1. Phase 0 → Milestone 1: Sparse Marketplace Validation Prototype

Before scaling component volume, prove the entire open marketplace architecture with **5 intentionally sparse components + 2 shared native services + 1 external community repo**:

| Component | Sculpted Solid (Official) | Editorial (Official) | Liquid Glass (Optional Pack) | Architectural Proof |
| :--- | :--- | :--- | :--- | :--- |
| **`Button`** | React, Vue, RN, MP | React | Web, RN iOS | Same behavior contract, 3 totally different DOM/View structures & motions |
| **`Switch`** | React, Vue, RN, MP | — | Web | Controlled/uncontrolled state, forms, elastic gesture, WCAG & a11y |
| **`Sheet`** | React, RN, MP | — | RN iOS | `OverlayManager`, interruptible `Presence`, arbitrary children vs native |
| **`Tabs`** | React, Vue | React | — | `Collection`, `Selection`, keyboard `RovingFocus`, sliding indicator |
| **`FlightCard`** | — | Community Repo | — | Independent 3rd-party component with zero official Core changes, installed via `monok add` |

Plus **2 shared Swift/Kotlin native services**: `Haptics` and data-driven `ActionSheet` (verified on macOS Tahoe Xcode for both Expo Dev Client and uni-app UTS).

---

## 2. Official First-Wave Core Set (`v0.2` · 12 Flagship Primitives)

Once Phase 0 protocols and the sparse prototype pass real-platform verification (Web, WeChat MP, iOS/Android):
- **Layout (4)**: `Box`, `Stack`, `Divider`, `Card` (+ `ListGroup` inset hairline variant)
- **Display (2)**: `Text`, `Badge`
- **Controls (4)**: `Button`, `Switch`, `Checkbox`, `Input`
- **Overlays (2)**: `Dialog`, `Sheet`

---

## 3. Open Marketplace Categories (Long-Term Community & Request-Driven Backlog)

User requests submitted via the lightweight Marketplace Website sync directly to **GitHub Issues** under these in-scope categories:

1. **Foundational Layout & Display**: `Grid`, `Container`, `SafeArea`, `ScrollArea`, `Heading`, `Tag/Chip`, `Avatar`, `Kbd`, `Stat`, `AnimatedNumber`, `EmptyState`, `Skeleton`, `Spinner`, `Progress`, `Timeline`, `Image` (with native `MediaPreview`), `StatusDot`.
2. **Forms & Inputs**: `IconButton`, `ButtonGroup`, `CheckboxGroup`, `RadioGroup`, `RadioCard`, `PasswordInput`, `Textarea`, `NumberInput/Stepper`, `PinInput (OTP)`, `Slider`, `RangeSlider`, `ToggleGroup`, `Rating`, `FileUpload`, `Form/FormField`, `SearchBar`.
3. **Navigation & Overlays**: `SegmentedControl`, `Accordion/Collapsible`, `Select`, `Combobox`, `Popover`, `DropdownMenu`, `ContextMenu`, `Tooltip`, `ActionSheet`, `Drawer`, `Toast` (3D stacked), `Alert/Banner`, `DatePicker/TimePicker`, `Calendar`, `Pagination`, `Steps`, `Breadcrumb`.
4. **AI / Agent UI** *(Marketplace Vertical)*: `AiMessageBubble`, `StreamingText`, `ThinkingAccordion`, `ToolCallCard`, `PromptComposer`, `ModelPicker`, `CitationPill`, `ApprovalBanner`.
5. **Consumer Mobile & Delight** *(Marketplace Vertical)*: `LivePill` (Dynamic Island status capsule), `FloatingDock / CapsuleTabBar`, `NavigationBar`, `SwipeableRow`, `PullToRefresh`, `SwipeCardDeck`, `BoardingPass / TicketCard`, `BalanceCard`, `HoldToConfirm`.
6. **Productivity & Desktop SaaS** *(Marketplace Vertical)*: `CommandPalette (⌘K)`, `AppShell / Sidebar`, `SettingsGroup`, `NotificationCenter`, `DataTable` (headless `@tanstack/table-core` composition), `VirtualList`.

---

## 4. Current Implemented Snapshot (47 Registry Manifests)

Beyond the 5-component sparse validation set and 12 core primitives, the workspace currently ships **47 MIT schema-v1 manifests** (indexed in [`registry/index.json`](../registry/index.json) and [`registry/llms.txt`](../registry/llms.txt)), including:
- **Core Machines & Contracts (26)**: `button`, `switch`, `dialog`, `tabs`, `checkbox`, `input`, `accordion`, `toast`, `slider`, `pin-input`, `command`, `radio-group`, `select`, `stepper`, `hold-to-confirm`, `tooltip`, `progress`, `popover`, `swipe-row`, `rating`, `pagination`, `collapsible`, `sheet-snap`, `menu`, `combobox`, `calendar` (+ interruptible `presence`).
- **Menus, Forms & Data**: `AlertDialog`, `DropdownMenu`, `Combobox`, `Calendar`, `Textarea`, `Tag`, `SearchBar`, `ToggleGroup`, `RadioCardGroup`, `DataTable` (sortable).
- **AI / Agent UI**: `AiMessageBubble`, `ThinkingAccordion`, `ToolCallCard`, `CitationPill`, `PromptComposer`, `StreamingText`, `ApprovalBanner`, `ModelPicker`, `ChainOfThought`.
- **Consumer Mobile & Cross-Platform**: `LivePill`, `Kbd`, `FloatingDock`, `TicketCard`, `ActionSheet` (Web fallback matching `MonokNativeCore`), `mk-wc-{button,switch,badge,checkbox,tabs,accordion}` (`@monok-ui/wc`), and `createOverlayHost` + `createIndexBarModel` + easycom SFCs (`@monok-ui/mp`).

See the OSS research benchmark in [`docs/research/2026-12-26-oss-component-libraries-benchmark.md`](./research/2026-12-26-oss-component-libraries-benchmark.md) and git-tracked issue log in [`.agents/issues/README.md`](../.agents/issues/README.md).
