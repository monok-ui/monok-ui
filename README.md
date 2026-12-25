# Monok UI

> 100% MIT-licensed, AI-native, open-source cross-platform component marketplace and runtime ecosystem for **Web (React, Vue, Angular, Web Components)**, **uni-app (Mini-Programs, H5, App)**, and **React Native (JS, Animated/Reanimated, Native iOS/Android)**.

- **Multi-design-language by design**: Separate zero-DOM Behavior Contracts from Design Packs (`--mk-<design>-*` tokens + full Renderer freedom) with 3 packs coexisting on one page: **`Sculpted Solid`** (official flagship zero-blur default: `crisp` / `matte` / `warm`), **`Editorial`** (two-layer roll-up), and **`Liquid Glass`** (optical lens + solid graded fallbacks).
- **Lightweight Git-driven marketplace**: Static/edge community site ([`website/`](./website/)) with zero backend DB; component requests route directly to GitHub Issues ([`.github/ISSUE_TEMPLATE/`](./.github/ISSUE_TEMPLATE/)), submissions validate against [`@monok-ui/registry-schema`](./packages/registry-schema/).
- **AI-native distribution**: Ships [`@monok-ui/mcp`](./packages/mcp/), generated [`registry/llms.txt`](./registry/llms.txt), and official Agent Skills ([`skills/monok-use`](./skills/monok-use/SKILL.md), [`skills/monok-author`](./skills/monok-author/SKILL.md)).
- **Explicit scope**: Foundational primitives, forms, overlays, AI/Agent UI, consumer mobile, and productivity SaaS are in scope. Charts/data-viz engines and rich-text editors stay out of scope (composable with third-party libraries).

## Workspace Layout (19 Packages)

```text
packages/
├── core/              # Zero-DOM behavior kernel + 26 machines/contracts (Button, Switch, Checkbox, Input, Slider, PinInput, Select, NumberInput, Tabs, Accordion, Collapsible, Dialog/Sheet, SheetSnap, Menu, Combobox, Calendar, Popover, Tooltip, ToastQueue, CommandPalette, RadioGroup, Progress, Rating, Pagination, HoldToConfirm, SwipeRow) + interruptible Presence
├── dom/               # Shared per-document OverlayManager (FocusTrap/scroll-lock/inert) + IME guards + ARIA connectors
├── tokens/            # Open 3-tier Token Compiler (Web CSS, MP WXSS, RN TS, Native JSON) + WCAG 2.1 checker
├── styles/            # Official default Sculpted Solid CSS/WXSS & compact RN style re-exports
├── react/             # React 18/19 adapter ('use client', StrictMode-safe, roving DOM focus, menus, forms/data, AI v2, mobile)
├── vue/               # Vue 3.5+ adapter (useId, safe action vs @press, v-model interactive/menus/forms/AI v2 suite)
├── angular/           # Angular 17–19 Signals adapter + real CVA (Button, Switch, Checkbox, Input, Dialog, Tabs)
├── react-native/      # RN adapter (stable primitives, 120Hz PanResponder/Animated Sheet, PortalHost, mobile widgets)
├── mp/                # uni-app & Mini-Program connector (single <page-container> OverlayHost, IndexBar model, easycom Vue 3 SFCs)
├── wc/                # Tier-2 non-destructive Light DOM Web Components (Button, Switch, Badge, Checkbox, Tabs, Accordion + /register)
├── registry-schema/   # Strict TypeScript schemas & validators (monok.manifest.json, monok.lock, VerificationRecord)
├── cli/               # Declarative monok CLI (validate, inspect, add --dry-run/--yes, status, diff)
├── mcp/               # Read-only stdio JSON-RPC 2.0 MCP server + llms.txt generator
└── conformance/       # Automated cross-framework, IME, roving-focus & P0/P1 regression Vitest suite (56 tests; 91 repo-wide)

design-packs/
├── sculpted-solid/    # Official zero-blur flagship Design Pack (crisp/matte/warm, 19 component CSS modules + WXSS + compact RN)
├── editorial/         # Second Design Pack proving independent DOM/motion + --mk-editorial-* scoping
└── liquid-glass/      # Optional 3rd Design Pack (optical lens + @supports / reduced-transparency fallbacks)

native/
├── ios/               # Pure Swift MonokNativeCore (ThemePayload, Haptics, ActionSheet, Alert, Toast; Tahoe Swift 6.3 / Xcode 26.6 verified)
├── android/           # Pure Kotlin monok.core (ThemePayload, Haptics, thread-safe ActionSheet)
└── bridges/
    ├── rn-native/     # @monok-ui/rn-native Expo Modules bridge + graceful JS fallback
    └── uni-native/    # uni_modules/monok-native-services UTS plugin (iOS/Android/MP-Weixin/Web)

registry/              # 47 MIT manifests, SHA-256 source templates, verifications, index.json & llms.txt
website/               # Independent lightweight static marketplace website prototype (zero backend DB)
skills/                # Official distributable Agent Skills (monok-use, monok-author)
scripts/               # Mechanical verification gates (agent-notes, md-links, package-boundaries, token-contrast)
```

## Commands

```bash
pnpm install
pnpm run build         # Build tokens -> 3 design packs -> styles -> all workspace packages + rn-native
pnpm run typecheck     # Strict TypeScript check across all workspace packages
pnpm test              # Run all Vitest suites (conformance + registry-schema + cli + mcp + wc + mp + rn-native)
pnpm run verify        # Run all 4 mechanical verification gates (notes, links, boundaries, WCAG AA contrast)
```

## Standing Orders, Architecture & Decision Memory

- [`AGENTS.md`](./AGENTS.md) — Concise standing orders, architectural invariants, runtime rules, and scope boundaries
- [`.agents/notes/README.md`](./.agents/notes/README.md) — Lifecycle-encoded engineering decision memory (`proposed/`, `implemented/`, `rejected/`, `archived/`)
- [`docs/defensive-patterns/README.md`](./docs/defensive-patterns/README.md) — Hard-won runtime, SSR, mini-program, RN, and registry gotchas
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — 6-layer open component marketplace architecture, two-tier framework matrix, and AI-native layer
- [`docs/ADR-001-STYLING.md`](./docs/ADR-001-STYLING.md) — Styling ADR: single-source Token Compiler + BEM CSS (PostCSS MP transform) + idiomatic RN styles
- [`docs/NATIVE_ARCHITECTURE.md`](./docs/NATIVE_ARCHITECTURE.md) — Data-driven shared Swift/Kotlin `MonokNativeCore` vs platform-owned arbitrary-children containers + Tahoe Xcode workflow
- [`docs/COMPONENT_CATALOG.md`](./docs/COMPONENT_CATALOG.md) — Sparse Validation Prototype + open marketplace vertical categories (excluding charts & rich text)
- [`docs/CONFORMANCE_AND_DX.md`](./docs/CONFORMANCE_AND_DX.md) — Registry manifest/lockfile, independent Verification Records, `@monok-ui/mcp` & Skills, conformance tests, and packaging

## Live Demos & Visual Explorations

- [`examples/marketplace-catalog.html`](./examples/marketplace-catalog.html) — Interactive 3-Design-Pack coexistence showcase (`Sculpted Solid` + `Editorial` + `Liquid Glass`)
- [`examples/compiled-css-demo.html`](./examples/compiled-css-demo.html) — Minimal live preview powered directly by compiled `packages/styles/dist/monok.css`
- [`design-explorations/index.html`](./design-explorations/index.html) — Official `Sculpted Solid` visual explorations (`Crisp · Family`, `Matte · Flighty`, `Warm · Airbnb`)
