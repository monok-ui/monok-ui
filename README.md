# Monok UI

> 100% MIT-licensed, AI-native, open-source cross-platform component marketplace and runtime ecosystem for **Web (React, Vue, Angular, Web Components)**, **uni-app (Mini-Programs, H5, App)**, and **React Native (JS, Animated/Reanimated, Native iOS/Android)**.

- **Multi-design-language by design**: Separate zero-DOM Behavior Contracts from Design Packs (`--mk-<design>-*` tokens + full Renderer freedom) with 3 packs coexisting on one page: **`Sculpted Solid`** (official flagship zero-blur default: `crisp` / `matte` / `warm`), **`Editorial`** (two-layer roll-up), and **`Liquid Glass`** (optical lens + solid graded fallbacks).
- **Lightweight Git-driven marketplace**: Static/edge community site ([`website/`](./website/)) with zero backend DB; component requests route directly to GitHub Issues ([`.github/ISSUE_TEMPLATE/`](./.github/ISSUE_TEMPLATE/)), submissions validate against [`@monok-ui/registry-schema`](./packages/registry-schema/).
- **AI-native distribution**: Ships [`@monok-ui/mcp`](./packages/mcp/), generated [`registry/llms.txt`](./registry/llms.txt), and official Agent Skills ([`skills/monok-use`](./skills/monok-use/SKILL.md), [`skills/monok-author`](./skills/monok-author/SKILL.md)).
- **Explicit scope**: Foundational primitives, forms, overlays, AI/Agent UI, consumer mobile, and productivity SaaS are in scope. Charts/data-viz engines and rich-text editors stay out of scope (composable with third-party libraries).

## Workspace Layout (19 Packages)

```text
packages/
├── core/              # Zero-DOM behavior kernel + 75 named subpaths (76 exports incl. range-slider, menubar, search-field, color-swatch, navigation-rail, time-field, callout, password-strength, pull-refresh, async-validator, relative-time, avatar, toast promise/dedupe, breadcrumbs, long-press, tag-input, i18n, meter, reorder, toolbar)
├── dom/               # Shared per-document OverlayManager + LiveAnnouncer ZWSP singleton + Hotkeys binder + ErrorSummary focus + SSR media/clipboard helpers + IME guards
├── tokens/            # Open 3-tier Token Compiler (Web CSS, MP WXSS, RN TS, Native JSON) + Design Pack diff + strict WCAG 2.1 (0.04045) checker
├── styles/            # Official default Sculpted Solid CSS/WXSS & compact RN style re-exports
├── react/             # React 18/19 adapter ('use client' 100%, IME 100%, 0 physical inline styles, Waves 1–34, 111 registry targets)
├── vue/               # Vue 3.5+ adapter (useId, IME 100%, 0 physical inline styles, Waves 1–34 parity, 84 registry targets)
├── angular/           # Angular 17–19 Signals adapter + real CVA (40 standalone components, 36 registry targets)
├── react-native/      # RN adapter (41 registry targets incl. 120Hz Sheet, ActionSheet/Alert/DatePicker/Share/Clipboard bridge, Wizard, Meter, Breadcrumbs, PasswordStrengthMeter, Editable, LiveRegion)
├── mp/                # uni-app & Mini-Program connector (OverlayHost, IndexBar, CountDown, SwipeCell, Carousel, Picker, DateRange, NumberFormat, Selection, FormValidation, Wizard, Pagination, TagInput, RelativeTime, PasswordStrength, Callout, TimeField, 58 easycom SFCs)
├── wc/                # Tier-2 non-destructive Light DOM Web Components (42 elements + /register; Svelte 5/Solid/Astro/Vanilla interop)
├── registry-schema/   # Strict TypeScript schemas & validators (monok.manifest.json, monok.lock, VerificationRecord)
├── cli/               # Declarative monok CLI (init, list, search ranked --json, stats --json, doctor, validate, inspect, add, status, diff)
├── mcp/               # Read-only stdio JSON-RPC 2.0 MCP server (5 tools incl. ranked search_components & compare_design_packs) + llms.txt generator
└── conformance/       # Automated cross-framework, IME, Hotkeys, Wizard, History, Selection, Search/Swatch/Rail, RangeSlider/Menubar, Bugfix, Finite/Memo Vitest suite (168 tests; 290 repo-wide)

design-packs/
├── sculpted-solid/    # Official zero-blur flagship Design Pack (crisp/matte/warm, 28 component CSS modules + WXSS, prefers-contrast, scrollbar-gutter, field-sizing, RTL logical CSS, forced-colors HCM)
├── editorial/         # Second Design Pack (zero-blur, 24 component stylesheets under --mk-editorial-*, RTL logical CSS, forced-colors HCM)
└── liquid-glass/      # Optional 3rd Design Pack (23 optical stylesheets + @supports / reduced-transparency / forced-colors fallbacks)

native/
├── ios/               # Pure Swift MonokNativeCore (11 modules incl. Share, Clipboard, Biometric; Tahoe Swift 6.3.3 12/12 + Simulator BUILD SUCCEEDED)
├── android/           # Pure Kotlin monok.core (11 modules incl. Share, Clipboard, Biometric; Tahoe kotlinc android-36 -Werror + JDK 17 JVM 50/50)
└── bridges/
    ├── rn-native/     # @monok-ui/rn-native Expo Modules bridge (ActionSheet/Alert/DatePicker/Share/Clipboard/Haptics, 7/7 Vitest)
    └── uni-native/    # uni_modules/monok-native-services UTS plugin (Haptics/ActionSheet/Share/Clipboard across iOS/Android/MP-Weixin/Web)

registry/              # 122 MIT manifests (286 target impls, 268 verified exports, 57 hashed/verified source files, 6 community templates), index.json & llms.txt
website/               # Independent lightweight static marketplace website prototype (zero backend DB, EN/中文/العربية, auto-RTL, ranked search, pack compare, trust ribbon, Has Native & @community filters, Copy AI Context, ? shortcuts, 279 smoke checks)
skills/                # Official distributable Agent Skills (monok-use, monok-author)
scripts/               # 7 mechanical verification gates (agent-notes, md-links, package-boundaries, token-contrast, registry-exports, manifest-hashes, adapter-invariants)
```

## Commands

```bash
pnpm install
pnpm run build         # Build tokens -> 3 design packs -> styles -> all workspace packages + rn-native
pnpm run typecheck     # Strict TypeScript check across all workspace packages
pnpm test              # Run all Vitest suites (conformance + registry-schema + cli + mcp + wc + mp + rn-native)
pnpm run verify        # Run all 7 mechanical verification gates (notes, links, boundaries, contrast, exports, hashes, adapter invariants)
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

- [`examples/flagship-app.html`](./examples/flagship-app.html) — Flagship zero-blur Sculpted Solid console with live `Crisp/Matte/Warm`, `Light/Dark`, and `LTR/RTL` switching
- [`examples/marketplace-catalog.html`](./examples/marketplace-catalog.html) — Interactive 3-Design-Pack coexistence showcase (`Sculpted Solid` + `Editorial` + `Liquid Glass`)
- [`examples/apps/expo-rn-starter/README.md`](./examples/apps/expo-rn-starter/README.md) & [`examples/apps/uni-app-starter/README.md`](./examples/apps/uni-app-starter/README.md) — Runnable starter blueprints
- [`docs/MIGRATION_AND_INTEGRATION.md`](./docs/MIGRATION_AND_INTEGRATION.md), [`docs/TESTING_AND_QUALITY_GATES.md`](./docs/TESTING_AND_QUALITY_GATES.md), [`docs/COMMUNITY_SUBMISSION_GUIDE.md`](./docs/COMMUNITY_SUBMISSION_GUIDE.md), [`docs/DESIGN_PACK_AUTHORING.md`](./docs/DESIGN_PACK_AUTHORING.md) & [`docs/PHYSICAL_DEVICE_CHECKLIST.md`](./docs/PHYSICAL_DEVICE_CHECKLIST.md) — Integration, quality gates, authoring, and graduation guides
- [`examples/compiled-css-demo.html`](./examples/compiled-css-demo.html) — Minimal live preview powered directly by compiled `packages/styles/dist/monok.css`
- [`design-explorations/index.html`](./design-explorations/index.html) — Official `Sculpted Solid` visual explorations (`Crisp · Family`, `Matte · Flighty`, `Warm · Airbnb`)
