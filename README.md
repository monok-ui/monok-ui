# Monok UI

> 100% MIT-licensed, open-source component marketplace and runtime ecosystem targeting **React**, **Vue**, **Angular**, and **React Native**. **uni-app** and **Web Components** are paused (put off); **HarmonyOS** is not a target.

- **Direction (in migration)**: On 2027-01-02 the project owner accepted [independent styles and feature components](./.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md). Four feature components (`glow-tile`, `player-card`, `track-list`, `waveform`) now live under `components/`; remaining packages still live under `packages/` and `design-packs/` (where `Sculpted Solid`, `Editorial`, `Nocturne`, and `Liquid Glass` share components via `data-scope`/`data-part`).
- **Documentation site**: Live at [monok-ui.github.io](https://monok-ui.github.io/) (source: [`monok-ui/monok-ui.github.io`](https://github.com/monok-ui/monok-ui.github.io)).
- **Lightweight Git-driven marketplace**: Static/edge community site ([`website/`](./website/)) with zero backend DB; component requests go to GitHub Issues ([`.github/ISSUE_TEMPLATE/`](./.github/ISSUE_TEMPLATE/)), and submissions validate against [`@monok-ui/registry-schema`](./packages/registry-schema/).
- **AI-native distribution**: Ships [`@monok-ui/mcp`](./packages/mcp/), generated [`registry/llms.txt`](./registry/llms.txt), and Agent Skills ([`skills/monok-use`](./skills/monok-use/SKILL.md), [`skills/monok-author`](./skills/monok-author/SKILL.md)).
- **Scope boundary**: Charts / data visualization engines, rich-text (WYSIWYG) editors, whole pages, and templates are out of scope.

## Component status

Accepted `preview` components and their platforms are defined by the `ACCEPTED` list in [`scripts/verify-registry-exports.ts`](./scripts/verify-registry-exports.ts). Run `monok stats` or read [`registry/index.json`](./registry/index.json) for current manifest and maturity counts.

| Platform | Package | Status today | Acceptance tests |
| --- | --- | --- | --- |
| React | `@monok-ui/react` | Active (fixes only during migration) | Chromium, Firefox, WebKit |
| Vue | `@monok-ui/vue` | Active (fixes only during migration) | The same suite as React |
| Angular | `@monok-ui/angular` | Active (fixes only during migration) | The same suite as React |
| React Native | `@monok-ui/react-native` | Active (fixes only during migration) | iPhone simulator and Android emulator (run by hand), Chromium through react-native-web |
| uni-app | `@monok-ui/mp` | Paused (no new work) | H5 build on a phone screen; WeChat build is compiled only |
| Web Components | `@monok-ui/wc` | Paused (no new work) | Chromium, Firefox, WebKit |

WeChat itself and physical phones are not tested yet. Entries not listed in `ACCEPTED` are `experimental`. Nothing is published to npm yet.

```sh
pnpm run test:browser              # Acceptance tests for every platform. ENGINE=firefox or webkit switches browser
pnpm run check:examples            # Compiles the documentation examples per platform
pnpm run pack:platform vue         # Packs one platform to try it in an app
pnpm --filter @monok-ui/conformance run test:install   # Installs every platform into an empty app from a local npm registry

# On a running Android emulator, with ANDROID_HOME set
pnpm --filter @monok-ui/conformance run build:android D:/mk
pnpm --filter @monok-ui/conformance run test:android

# On a Mac with Xcode and CocoaPods. List simulator ids with: xcrun simctl list devices
pnpm --filter @monok-ui/conformance run build:ios /tmp/mk <simulator id>
pnpm --filter @monok-ui/conformance run test:ios /tmp/mk <simulator id>
```

## Workspace Layout

Four feature components live under `components/`. The remaining components live in the pre-migration layout under `packages/` and `design-packs/`. `styles/` does not exist yet.

```text
components/
├── glow-tile/         # Standalone @monok-ui/glow-tile (React, Vue, Angular, React Native)
├── player-card/       # Standalone @monok-ui/player-card (React, Vue, Angular, React Native)
├── track-list/        # Standalone @monok-ui/track-list (React, Vue, Angular, React Native)
└── waveform/          # Standalone @monok-ui/waveform (React, Vue, Angular, React Native)
packages/
├── core/              # State machines without DOM access, one import path per component
├── dom/               # Shared OverlayManager, LiveAnnouncer, hotkeys, positioning, SSR/IME helpers
├── tokens/            # 3-tier Token Compiler (Web CSS, MP WXSS, RN TS, Native JSON) + diff + WCAG 2.1 contrast checker
├── styles/            # Copies built Sculpted Solid CSS/WXSS artifacts and re-exports RN styles
├── react/             # React 18/19 components
├── vue/               # Vue 3.5+ components
├── angular/           # Angular 17.1+ components, built on signals
├── react-native/      # React Native components (declares >=0.73.0 today; target rises to 0.79)
├── mp/                # Paused: uni-app & Mini-Program connector and easycom SFCs (no new work)
├── wc/                # Paused: Light DOM Web Components (no new work)
├── registry-schema/   # TypeScript schemas & validators (monok.manifest.json, monok.lock, VerificationRecord)
├── cli/               # Declarative monok CLI (init, list, search, stats, doctor, validate, inspect, add, status, diff)
├── mcp/               # Read-only stdio JSON-RPC 2.0 MCP server + llms.txt generator
└── conformance/       # Unit tests, browser acceptance suite, iOS/Android checks, and install trial

design-packs/
├── sculpted-solid/    # Existing Design Pack, zero-blur (crisp, matte, warm)
├── editorial/         # Existing Design Pack, zero-blur serif/ink
├── nocturne/          # Existing Design Pack for media: graphite panels and colored light (experimental)
└── liquid-glass/      # Existing optional optical Design Pack with solid fallbacks

native/
├── ios/               # Pure Swift MonokNativeCore (swift test and simulator build)
├── android/           # Pure Kotlin monok.core (kotlinc -Werror against android-36, JVM smoke tests)
└── bridges/
    ├── rn-native/     # @monok-ui/rn-native Expo Modules bridge
    └── uni-native/    # Paused: uni_modules/monok-native-services UTS plugin (no new work)

registry/              # Manifests, verification records, index.json, and llms.txt. Count entries with `monok stats`
website/               # Static marketplace website prototype (zero backend DB)
skills/                # Agent Skills (monok-use, monok-author)
scripts/               # Mechanical verification gates (verify-all.ts)
```

## Commands

```bash
pnpm install
pnpm run build         # Build tokens -> design packs -> styles -> workspace packages + rn-native
pnpm run typecheck     # Strict TypeScript check across all workspace packages
pnpm test              # Run all Vitest suites (conformance + registry-schema + cli + mcp + wc + mp + rn-native)
pnpm run verify        # Run all mechanical gates (notes, links, boundaries, contrast, exports, hashes, adapter invariants, works)
```

## Standing Orders, Architecture & Decision Memory

- [`AGENTS.md`](./AGENTS.md) — Concise standing orders, architectural invariants, runtime rules, and scope boundaries
- [`.agents/notes/README.md`](./.agents/notes/README.md) — Lifecycle-encoded engineering decision memory (`proposed/`, `implemented/`, `rejected/`, `archived/`)
- [`.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md`](./.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md) — Accepted architecture note and migration order
- [`docs/defensive-patterns/README.md`](./docs/defensive-patterns/README.md) — Hard-won runtime, SSR, mini-program, RN, and registry gotchas
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Target architecture, current state, and migration order
- [`docs/ADR-001-STYLING.md`](./docs/ADR-001-STYLING.md) — Historical styling ADR (with 2027-01-02 correction)
- [`docs/NATIVE_ARCHITECTURE.md`](./docs/NATIVE_ARCHITECTURE.md) — Shared Swift/Kotlin `MonokNativeCore`, native view boundary, and Tahoe Xcode workflow
- [`docs/COMPONENT_CATALOG.md`](./docs/COMPONENT_CATALOG.md) — Open marketplace categories and earlier prototype notes
- [`docs/CONFORMANCE_AND_DX.md`](./docs/CONFORMANCE_AND_DX.md) — Current registry manifest/lockfile, Verification Records, `@monok-ui/mcp`, Skills, and packaging

## Live Demos & Visual Explorations

- [`examples/flagship-app.html`](./examples/flagship-app.html) — Sculpted Solid console with live `Crisp/Matte/Warm`, `Light/Dark`, and `LTR/RTL` switching
- [`examples/marketplace-catalog.html`](./examples/marketplace-catalog.html) — Interactive Design Pack coexistence showcase
- [`examples/apps/expo-rn-starter/README.md`](./examples/apps/expo-rn-starter/README.md) & [`examples/apps/uni-app-starter/README.md`](./examples/apps/uni-app-starter/README.md) — Starter blueprints
- [`docs/MIGRATION_AND_INTEGRATION.md`](./docs/MIGRATION_AND_INTEGRATION.md), [`docs/TESTING_AND_QUALITY_GATES.md`](./docs/TESTING_AND_QUALITY_GATES.md), [`docs/COMMUNITY_SUBMISSION_GUIDE.md`](./docs/COMMUNITY_SUBMISSION_GUIDE.md), [`docs/DESIGN_PACK_AUTHORING.md`](./docs/DESIGN_PACK_AUTHORING.md) & [`docs/PHYSICAL_DEVICE_CHECKLIST.md`](./docs/PHYSICAL_DEVICE_CHECKLIST.md) — Integration, quality gates, authoring, and graduation guides
- [`examples/compiled-css-demo.html`](./examples/compiled-css-demo.html) — Live preview powered by `packages/styles/dist/monok.css`
- [`design-explorations/index.html`](./design-explorations/index.html) — `Sculpted Solid` visual explorations (`Crisp · Family`, `Matte · Flighty`, `Warm · Airbnb`)
