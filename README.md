# Monok UI

> 100% MIT-licensed, AI-native, open-source cross-platform component marketplace and runtime ecosystem for **Web (React, Vue, Angular, Web Components)**, **uni-app (Mini-Programs, H5, App)**, and **React Native (JS, Animated/Reanimated, Native iOS/Android)**.

- **Multi-design-language by design**: Separate zero-DOM Behavior Contracts from Design Packs (`--mk-<design>-*` tokens + full Renderer freedom) with 3 packs coexisting on one page: **`Sculpted Solid`** (official flagship zero-blur default: `crisp` / `matte` / `warm`), **`Editorial`** (two-layer roll-up), and **`Liquid Glass`** (optical lens + solid graded fallbacks).
- **Lightweight Git-driven marketplace**: Static/edge community site ([`website/`](./website/)) with zero backend DB; component requests route directly to GitHub Issues ([`.github/ISSUE_TEMPLATE/`](./.github/ISSUE_TEMPLATE/)), submissions validate against [`@monok-ui/registry-schema`](./packages/registry-schema/).
- **AI-native distribution**: Ships [`@monok-ui/mcp`](./packages/mcp/), generated [`registry/llms.txt`](./registry/llms.txt), and official Agent Skills ([`skills/monok-use`](./skills/monok-use/SKILL.md), [`skills/monok-author`](./skills/monok-author/SKILL.md)).
- **Explicit scope**: Foundational primitives, forms, overlays, AI/Agent UI, consumer mobile, and productivity SaaS are in scope. Charts/data-viz engines and rich-text editors stay out of scope (composable with third-party libraries).

## Workspace Layout (19 Packages)

```text
packages/
├── core/              # Zero-DOM behavior kernel + 34 machines/contracts (incl. SheetSnap, Menu, Combobox, Calendar, CountDown, HoverCard, ContextMenu, FileUpload, FloatingBubble, Color, VirtualList, Splitter, Signature) + interruptible Presence
├── dom/               # Shared per-document OverlayManager (FocusTrap/scroll-lock/inert) + IME guards + ARIA connectors
├── tokens/            # Open 3-tier Token Compiler (Web CSS, MP WXSS, RN TS, Native JSON) + WCAG 2.1 checker
├── styles/            # Official default Sculpted Solid CSS/WXSS & compact RN style re-exports
├── react/             # React 18/19 adapter ('use client', StrictMode-safe, roving DOM focus, Waves 1–6 suite)
├── vue/               # Vue 3.5+ adapter (useId, safe action vs @press, v-model Waves 1–5 parity suite)
├── angular/           # Angular 17–19 Signals adapter + real CVA (14 components incl. Slider, Select, Accordion, AlertDialog, Rating)
├── react-native/      # RN adapter (18+ components incl. 120Hz Sheet, ActionSheet JS/Native bridge, Progress, Rating, Price, CountDown)
├── mp/                # uni-app & Mini-Program connector (single <page-container> OverlayHost, IndexBar, CountDown, SwipeCell, 10 easycom SFCs)
├── wc/                # Tier-2 non-destructive Light DOM Web Components (10 elements incl. Dialog, Slider, Tooltip, Rating + /register)
├── registry-schema/   # Strict TypeScript schemas & validators (monok.manifest.json, monok.lock, VerificationRecord)
├── cli/               # Declarative monok CLI (validate, inspect, add --dry-run/--yes, status, diff)
├── mcp/               # Read-only stdio JSON-RPC 2.0 MCP server + llms.txt generator
└── conformance/       # Automated cross-framework, IME, roving-focus & Wave 1–6 Vitest suite (70 tests; 111 repo-wide)

design-packs/
├── sculpted-solid/    # Official zero-blur flagship Design Pack (crisp/matte/warm, 20 component CSS modules + WXSS + compact RN)
├── editorial/         # Second Design Pack (zero-blur, 8 component stylesheets under --mk-editorial-*)
└── liquid-glass/      # Optional 3rd Design Pack (9 optical stylesheets + @supports / reduced-transparency fallbacks)

native/
├── ios/               # Pure Swift MonokNativeCore (ThemePayload, Haptics, ActionSheet, Alert, Toast, DatePicker; Tahoe 7/7 + Simulator verified)
├── android/           # Pure Kotlin monok.core (ThemePayload, Haptics, ActionSheet, Alert, Toast, DatePicker; Tahoe kotlinc android-36 -Werror verified)
└── bridges/
    ├── rn-native/     # @monok-ui/rn-native Expo Modules bridge + graceful JS fallback
    └── uni-native/    # uni_modules/monok-native-services UTS plugin (iOS/Android/MP-Weixin/Web)

registry/              # 70 MIT manifests, SHA-256 source templates, verifications, index.json & llms.txt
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
