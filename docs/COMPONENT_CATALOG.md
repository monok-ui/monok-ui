# Monok UI — Open Marketplace Catalog & Validation Roadmap

> **Open Catalog Philosophy**: Monok UI is an **open, sparsely-populated component marketplace**, not a closed monolithic component list. Components, Design Packs, and Platform Implementations evolve independently and declare per-target maturity (`Stable | Preview | Experimental | Native enhancement | Planned | N/A`).
>
> **Notice (2027-01-02):** The roadmap and prototype tables below reflect the earlier Design Pack model. Current architecture and migration order live in [independent styles and feature components](../.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md).
>
> **Explicitly Out of Scope**: Charts / data visualization engines, rich-text (WYSIWYG) editors, whole pages, and templates.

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

## 4. What Is in the Registry

`monok stats` counts the entries by kind, platform and maturity, and [`registry/index.json`](../registry/index.json) lists them. Helper functions, duplicates and the `@community` templates were removed on 2026-12-28. The [archived market proposal](../.agents/notes/archived/architecture/2026-12-28-collections-and-component-market.md) records the rules used then; new direction lives in [independent styles and feature components](../.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md).

See the OSS research benchmarks under [`docs/benchmarks/`](./benchmarks/), initial benchmark [`docs/research/2026-12-26-oss-component-libraries-benchmark.md`](./research/2026-12-26-oss-component-libraries-benchmark.md), stability policy in [`docs/ROADMAP_AND_STABILITY.md`](./ROADMAP_AND_STABILITY.md), and git-tracked issue log in [`.agents/issues/README.md`](../.agents/issues/README.md).
