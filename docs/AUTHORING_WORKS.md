# Authoring a Work (Style or Feature Component)

Monok UI has one unified Market containing two kinds of **work**:

- **Style** (`styles/<id>/`): a set of components designed together (e.g., `styles/liquid-glass`, `styles/sculpted-solid`).
- **Feature component** (`components/<id>/`): one standalone component for one situation (e.g., `components/player-card`, `components/glow-tile`, `components/track-list`, `components/waveform`).

Unfinished source material in `styles/` (such as `styles/nocturne` and `styles/editorial`) has neither `package.json` nor `manifest.json`; the registry and verification gates skip it. Having only one of the two files is an error.

## Package layout

```text
styles/<id>/  (or components/<id>/)
  package.json          MIT, framework peerDeps optional, sideEffects: ["**/*.css"]
  manifest.json         schemaVersion "2" WorkManifest
  SPEC.md               Visual design, accessibility, and fallback contract
  README.md             Usage and API overview
  tsconfig.json         Builds react, vue, react-native, shared
  tsconfig.angular.json Builds angular with ngc (TypeScript ~5.8.3)
  src/
    react/              index.ts + one file per component ('use client')
    vue/                index.ts + per-component subpath entries
    angular/            index.ts + per-component subpath entries (<mk-<prefix>-*>)
    react-native/       index.ts + per-component subpath entries (RN >= 0.79)
    shared/             tokens.css, messages.ts, one CSS file per component.
                        When order matters, styles.css lists the parts as @import
```

## Rules every work must follow

1. **Independence**: never import another work; run without requiring a Monok provider (React Native keeps a single optional host/Theme for overlays).
2. **Prefix isolation**: prefix CSS classes, custom properties, and keyframes (`mk-<prefix>-*`, `--mk-<prefix>-*`), Angular selectors (`<mk-<prefix>-*>`), and Swift/Kotlin symbols (`Monok<Prefix>*`).
3. **Shared `OverlayManager`**: use `@monok-ui/dom`'s document-stored manager for Escape, focus traps, and scroll locking.
4. **Lucide icons only**: import from `lucide-react`, `@lucide/vue`, `@lucide/angular`, or `lucide-react-native`. Do not hand-draw SVG icons or use glyph characters such as `▾` or `×`. Non-icon SVGs require a `monok-graphic:` comment.
5. **English built-in text only**: keep defaults in one `messages` module per work, replaceable via props, with RTL layout supported using logical CSS properties.
6. **Contrast & accessibility**: interactive label surfaces meet >= 4.5:1 WCAG AA contrast (exceptions: `OWNER_EXCEPTIONS` in `scripts/verify-token-contrast.ts`), keyboard navigation works, and motion respects `prefers-reduced-motion`.
7. **Width, not device kind**: adapt layout to container/window width.
8. **Optional peer deps**: keep frameworks and `react-native-svg` in optional `peerDependencies` (never `dependencies`).
9. **Platform order**: start on React (or React Native when native-backed); port to Vue, Angular, and RN after owner approval.

## Build and verify

```sh
pnpm run build          # Runs monok-build across styles/* and components/*
pnpm run build:registry # Regenerates registry/index.json and registry/llms.txt
pnpm run typecheck      # Strict TypeScript + Angular ngc checks
pnpm test               # Unit and conformance tests
pnpm run verify         # Mechanical gates (notes, links, boundaries, contrast, exports, hashes, invariants, works)
```

See [docs/ARCHITECTURE.md](./ARCHITECTURE.md) and [docs/DEFENSIVE_PATTERNS.md](./DEFENSIVE_PATTERNS.md) before modifying state machines, overlays, or native bridges.
