# Monok UI Architecture

Monok UI targets **React**, **Vue**, **Angular**, and **React Native** (`>= 0.79`). Its dependency flow points strictly inward:

```text
Market (registry, CLI, MCP, skills) -> works (styles/*, components/*) -> optional tools (packages/*)
```

## Works

A **work** is an independent npm package with its own `SPEC.md`, schema v2 `manifest.json`, source files, and styles:

- **Styles** (`styles/*`): multi-component sets designed together — currently `@monok-ui/cozy-island` (prefix `island`, React only) and `@monok-ui/liquid-glass` (prefix `glass`, React only).
- **Feature components** (`components/*`): standalone single-purpose components — currently `@monok-ui/glow-tile`, `@monok-ui/player-card`, `@monok-ui/track-list`, and `@monok-ui/waveform`.

Works never import each other, share no base component, and render without requiring a Monok provider (React Native keeps an optional `Theme` host for portals/overlays).

## Isolation

Every work prefixes its CSS classes, custom properties, and keyframes (`mk-<prefix>-*`, `--mk-<prefix>-*`), Angular selectors (`<mk-<prefix>-*>`), and Swift/Kotlin symbols (`Monok<Prefix>*`).

Overlays from every work share a single `OverlayManager` stored on `document` under `Symbol.for('monok-ui.overlay-manager')`, so Escape handling, focus trapping, and scroll locking coordinate even when multiple versions of `@monok-ui/dom` are loaded.

## Optional tools (`packages/*`)

| Package | Role |
| --- | --- |
| `@monok-ui/core` | Zero-DOM (`lib: ["ES2022"]`) state machines, kernel, and interruptible Presence |
| `@monok-ui/dom` | Document-stored `OverlayManager`, DOM normalization, keyboard/focus helpers, positioning |
| `@monok-ui/adapters` | Framework glue (`./react`, `./vue`, `./angular`, `./react-native`) |
| `@monok-ui/ai` | Rules for AI chat without a look: streaming Markdown, code colors, reasoning, composer (zero-DOM), `./dom` for following the end, `./react` hooks. Knows no model SDK |
| `@monok-ui/tokens` | Token compiler and WCAG 2.1 contrast helpers |
| `@monok-ui/build` | `monok-build` CLI (compiles TS, Angular `ngc`, and CSS with `withoutDir`) |
| `@monok-ui/registry-schema` | Schema v2 types, validators, and bundled copy of `registry/` |
| `@monok-ui/cli` | `monok` CLI for discovery, validation, and npm-only installs |
| `@monok-ui/mcp` | Stdio MCP server exposing `search_components`, `get_component_manifest`, `plan_install`, `validate_manifest`, and `compare_styles` |
| `@monok-ui/conformance` | Unit, mechanical, and Playwright browser test suites |

## State machines

Which item a menu highlights next has nothing to do with a framework, so it lives in `core` as a machine. What a key press means in a browser lives in `dom`. A bug fixed there is fixed on every platform. Works may use machines, but do not have to.

`createStoreMachine` from `@monok-ui/core/kernel` takes `initialState`, `initialProps` and a pure `reduce(state, event, props, effects)`. `useMachine` from `@monok-ui/adapters` connects it to React and Vue, `createMachineSignal` to Angular.

| Method | What it does |
| --- | --- |
| `send(event)` | Handles an event |
| `getSnapshot()`, `subscribe(listener)` | Read the state, and hear of every change |
| `replaceProps(props)`, `patchProps(props)` | Replace all props, or change some |
| `destroy()` | Stops timers and listeners |

See [DEFENSIVE_PATTERNS.md](./DEFENSIVE_PATTERNS.md) for the rules that prevent bugs.

## Native layer (`native/`)

Shared pure Swift (`native/ios/`) and Kotlin (`native/android/`) modules (`MonokNativeCore`) provide data-driven OS services and system presenters, bridged to React Native by `@monok-ui/rn-native` (`native/bridges/rn-native/`). Visual works never bundle copies of `MonokNativeCore`; they declare optional capabilities and degrade gracefully when absent. See [NATIVE_ARCHITECTURE.md](./NATIVE_ARCHITECTURE.md).

## Registry

`scripts/build-registry-index.ts` reads `styles/*/manifest.json`, `components/*/manifest.json`, and `native/manifest.json` directly into `registry/index.json` (`schemaVersion: "2"`) and `registry/llms.txt`.

See [AUTHORING_WORKS.md](./AUTHORING_WORKS.md) for package conventions and [KNOWN_ISSUES.md](./KNOWN_ISSUES.md) for open items.
