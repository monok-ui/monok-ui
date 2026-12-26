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

## 4. Current Implemented Snapshot (Wave 60 · 194 Registry Manifests · 468 Targets)

Beyond the 5-component sparse validation set and 12 core primitives, the workspace currently maintains **194 MIT schema-v1 manifests** (indexed in [`registry/index.json`](../registry/index.json) and [`registry/llms.txt`](../registry/llms.txt)), including **31 independent community templates** (`@community/flight-card`, `@community/ai-status-card`, `@community/metric-tile`, `@community/activity-feed-item`, `@community/changelog-entry`, `@community/shortcuts-card`, `@community/release-banner`, `@community/pricing-tier`, `@community/api-key-row`, `@community/empty-onboarding`, `@community/webhook-delivery-row`, `@community/env-var-row`, `@community/status-incident-card`, `@community/usage-quota-bar`, `@community/feature-flag-row`, `@community/audit-log-entry`, `@community/member-invite-row`, `@community/session-device-row`, `@community/dns-record-row`, `@community/invoice-line-item`, `@community/deployment-row`, `@community/quota-banner`, `@community/webhook-secret-card`, `@community/release-note-card`, `@community/pricing-comparison-row`, `@community/incident-timeline-row`, `@community/sla-uptime-strip`, `@community/maintenance-banner`, `@community/rollback-banner`, `@community/billing-cycle-card`, `@community/api-rate-limit-card`):
- **Core Behavior Kernel & Subpaths (`@monok-ui/core` · 120 named subpaths milestone! / 121 exports)**: Zero-DOM ES2022 contracts spanning primitives (`button`, `switch`, `dialog`, `tabs`, `checkbox`, `input`, `accordion`, `toast` with `UPDATE`/`dedupe`/`enqueuePromiseToast`, `slider`, `pin-input`, `command`, `radio-group`, `select`, `stepper`, `hold-to-confirm`, `tooltip`, `progress`, `popover`, `swipe-row`, `rating`, `pagination`, `collapsible`, `sheet-snap`, `menu`, `combobox`, `calendar`, `countdown`, `hover-card`, `context-menu`, `file-upload`, `floating-bubble`, `color`, `virtual-list`, `splitter`, `signature`, `tree-view`, `carousel`, `cascader`, `tour`, `transfer`, `mentions`, `date-range`), enterprise/a11y (`editable`, `live-announcer`, `scroll-area`, `hotkeys`, `wizard`, `history`, `error-summary`, `selection`, `viewport`, `table-sort`, `positioner`, `search-rank`), and Waves 24–60 (`i18n`, `meter`, `reorder`, `toolbar`, `breadcrumbs`, `long-press`, `tag-input`, `async-validator`, `relative-time`, `avatar`, `password-strength`, `pull-refresh`, `time-field`, `callout`, `search-field`, `color-swatch`, `navigation-rail`, `range-slider`, `menubar`, `drop-zone`, `progress-circle`, `notification-inbox`, `streaming-buffer`, `network-status`, `angle-slider`, `grid-list`, `stopwatch`, `shortcut-recorder`, `floating-panel`, `filter-builder`, `idle-timer`, `split-button`, `undo-toast`, `countdown-button`, `disclosure-group`, `inline-confirm`, `confirm-queue`, `stepper-form`, `marquee`, `color-area`, `listbox`, `qr-card`, `segment-group`, `json-tree`, `unified-timer`, `inline-notice`, `copy-feedback`, `steps-progress`, `focus-scope`, `action-bar`, `scroll-spy`, `hotkey-scope`, `sticky-header`, `batch-select`, `scroll-lock`, `stepper-nav`, `byte-format`, `debounce-query`, `text-truncate`, `shortcut-match`, `url-query`, `retry-backoff`, `privacy-mask`, `step-queue`, plus interruptible `presence`).
- **Web Tier-1 Adapters**: React 18/19 (`@monok-ui/react`, `'use client'` 100%, Waves 1–60, **187** targets), Vue 3.5+ (`@monok-ui/vue`, Waves 1–60 parity, **145** targets), and Angular 17–19 Signals (`@monok-ui/angular`, **84** standalone components / **72** targets).
- **Web Tier-2, Design Packs & Native**: Non-destructive Light DOM Web Components (`@monok-ui/wc`, **66** elements), zero-DOM uni-app connector + **106** easycom SFCs (`@monok-ui/mp`), 3 isolated Design Packs (`Sculpted Solid` **50** CSS modules milestone! + WXSS, `Editorial` **48** zero-blur CSS, `Liquid Glass` **47** optical + graded fallbacks), `@monok-ui/react-native` (**50** targets milestone!), and **31 shared Swift/Kotlin `MonokNativeCore` modules** (`ThemePayload`, `Haptics`, `ActionSheet`, `Alert`, `Toast`, `DatePicker`, `WheelPicker`, `MediaPreview`, `Share`, `Clipboard`, `Biometric`, `Linking`, `Network`, `KeepAwake`, `Orientation`, `DeviceState`, `Brightness`, `Locale`, `ScreenSecurity`, `AppMeta`, `Battery`, `Crypto`, `DeviceInfo`, `Accessibility`, `Keyboard`, `PermissionStatus`, `DeepLinkParser`, `StorageEnvelope`, `Contrast`, `DateFormat`, `PrivacyMask`) verified on macOS Tahoe (`32/32` Swift tests, `182/182` JDK 17 JVM, **31/31** RN/UTS bridge parity).
- **Independent Marketplace Tooling**: `@monok-ui/cli` (`init`, `list`, ranked `search`, `stats`, `doctor`, `validate`, `inspect`, `add`, `status`, `diff`), `@monok-ui/mcp` (5 tools incl. ranked `search_components` & `compare_design_packs`), static [`website/`](../website/), official Agent Skills (`monok-use`, `monok-author`), and **7 mechanical verification gates** (`pnpm run verify`).

See the OSS research benchmarks under [`docs/benchmarks/`](./benchmarks/), initial benchmark [`docs/research/2026-12-26-oss-component-libraries-benchmark.md`](./research/2026-12-26-oss-component-libraries-benchmark.md), stability policy in [`docs/ROADMAP_AND_STABILITY.md`](./ROADMAP_AND_STABILITY.md), and git-tracked issue log in [`.agents/issues/README.md`](../.agents/issues/README.md).
