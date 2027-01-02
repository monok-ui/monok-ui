# Agent Note: Independent Styles and Feature Components

Status: implemented

This replaces the style model of the [unified Market](../../archived/architecture/2027-01-01-unified-market-package-distribution-and-style-switching.md) and of the rejected [collections](../../rejected/architecture/2026-12-28-collections-and-component-market.md). What works share is in two other notes: [native services](./2026-12-26-shared-native-services-and-platform-boundaries.md) and the [browser layer](./2026-12-26-shared-browser-layer-and-acceptance-suite.md).

## Problem

Monok UI needs to grow to many styles and single-situation feature components. The previous structure coupled all styles to shared component packages (`packages/{react,vue,angular,react-native}`), baked Sculpted Solid into them, styled feature components (`PlayerCard`, `Waveform`, `TrackList`, `GlowTile`) three times, and allowed outer `[data-mk-design]` selectors to leak into nested styles.

## Decision

1. **Two kinds of work.** A *work* is either a **style** (`styles/<name>/`, e.g., `liquid-glass`, `cozy-island`) or a **feature component** (`components/<name>/`, e.g., `glow-tile`, `player-card`, `waveform`, `track-list`). Works never import each other, have no common base component, and run without a Monok provider.
2. **Prefix isolation.** Every work prefixes CSS classes, custom properties, and keyframes (`mk-<prefix>-*`, `--mk-<prefix>-*`), Angular selectors (`<mk-<prefix>-*>`), and Swift/Kotlin symbols (`Monok<Prefix>*`). `data-scope` and `data-part` remain on elements of `@monok-ui/dom`'s shared connectors; current style works use prefixed classes instead.
3. **One package per work.** Each work exports, for the platforms it has, `./react`, `./vue`, `./angular`, `./react-native`, per-component subpaths (`./<platform>/<component>`), `./styles.css`, `./styles/<component>.css` (for styles), and `./manifest.json`. Frameworks are optional peer dependencies; `react-native-svg` is optional peer-only. Minimum React Native version is `0.79`.
4. **Shared optional tools.** `@monok-ui/core` (zero-DOM state machines), `@monok-ui/dom` (overlays, focus, positioning, shared document-stored `OverlayManager`), `@monok-ui/adapters` (framework glue), `@monok-ui/ai` (rules for AI chat, without a look), `@monok-ui/tokens` (token compiler), and `@monok-ui/build` (`monok-build` + `withoutDir`).
5. **Icons and text.** Icons come from Lucide (`lucide-react`, `@lucide/vue`, `@lucide/angular`, `lucide-react-native`). Built-in UI text is English only, centralized per work and replaceable via props, with RTL preserved.
6. **Direct works-only registry, CLI, and MCP.** `registry/index.json` (schema v2) indexes `styles/*/manifest.json`, `components/*/manifest.json`, and `native/manifest.json` (`@monok/native-services`) directly—no `registry/works/` conversion. Folders with neither `package.json` nor `manifest.json` are skipped by gates and the registry; folders with only one file fail verification. CLI and MCP resolve `liquid-glass`, `liquid-glass/button`, `player-card`, and `native-services`, and reject ambiguous bare names such as `button` by listing matching styles.
7. **Removed legacy surface.** `packages/{react,vue,angular,react-native,styles,mp,wc}`, `design-packs/`, `native/bridges/uni-native`, `registry/manifests/`, `registry/works/`, `website/`, and unaccepted components have been removed. Sculpted Solid and the unfinished source folders Nocturne and Editorial were later removed by the owner.

## Alternatives considered

- **One set of components, many skins.** Rejected: every style ends up as the same button in other colors.
- **Shared API, free structure.** Rejected: components with different interactions must not be forced into one prop contract.
- **A required component list per style.** Rejected: forces styles to ship parts they do not design.
- **Feature components following an app theme.** Rejected: composing works is the app's choice.
- **Copying source into the app, as shadcn does.** Rejected by the owner: apps would have to maintain the components themselves, and fixes would not reach them.
- **One set of names for the CSS of all works.** Rejected: two styles on one page would overwrite each other without a warning.
- **One package per style and platform.** Rejected: multiplies package publishing and version coordination by four.
- **uni-app now.** Put off by the owner. If it returns, it should be as uni-app x: only nvue pages of uni-app can hold native views, DCloud [stopped maintaining nvue in 2024](https://doc.dcloud.net.cn/uni-app-x/), and support for uni-app's App platform ends in early 2027. Three things need a trial first: installing components from npm, sharing one native view with React Native through [`native-view`](https://doc.dcloud.net.cn/uni-app-x/component/native-view.html), and an icon adapter, because Lucide has no package for it.
- **Web Components now.** Put off by the owner. If they return, a Select in a shadow root needs a trial first. In the light DOM it would create nodes inside markup another framework owns.
- **Native looks per device kind.** Rejected: layout follows width, not device kind.
- **Private copies of core/dom/adapters per style.** Rejected: overlay/focus fixes would diverge across works.

## Consequences

- Styles and feature components can coexist on one page and install independently via npm (`monok add`).
- The documentation site (`monok-ui.github.io`) shows each style component in the styles that have it (Cozy Island and Liquid Glass) and each feature component on every platform it ships.
- The library pages of a style on that site are made with the style's own components and share no layout with the pages of another style, so they show the style at work. The overview and the component pages of one style share a shell and a scene, so that going from one to the other stays in the same place. Liquid Glass has such pages at `/liquid-glass/`, Cozy Island at `/cozy-island/`. The Market only leads there: it shows a poster for each style, searches in all of them, and has pages of its own only for components that belong to no style.
- Neither Liquid Glass nor Cozy Island ships `@layer` wrappers or `data-scope`/`data-part` attributes, see [Liquid Glass](./2027-01-02-liquid-glass-is-a-port-of-glisse.md). No style work ships Vue, Angular or React Native today; those platforms use the four feature components.
- Browser tests, install trial, and picture comparisons remain temporarily paused until the redesign (see [docs/KNOWN_ISSUES.md](../../../../docs/KNOWN_ISSUES.md)).
- `Liquid Glass` retains its recognizable name; pages must not imply it comes from Apple.
