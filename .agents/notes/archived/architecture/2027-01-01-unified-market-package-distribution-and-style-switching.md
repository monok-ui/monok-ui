# Agent Note: Unified Market, Package-Only UI Distribution, and Design Style Switching

Status: archived — one Market and npm-only distribution still hold. The style model was replaced by [independent styles and feature components](../../implemented/architecture/2027-01-02-independent-styles-and-feature-components.md)

One Market and npm-only distribution still hold. The style model below (one shared component restyled by many Design Packs, with no feature components) is being replaced by [independent styles and feature components](../../implemented/architecture/2027-01-02-independent-styles-and-feature-components.md). The code follows the old model until that migration ends.

## Problem

Monok UI drifted into a split mental model across the monorepo and documentation site:

1. **Concept split (`Components` vs `Market`)**: Official cross-platform primitives (`Button`, `Select`, `Dialog`, etc.) lived under `/components/` as npm packages styled by `MonokProvider`, while a separate `/market/` section presented four Nocturne components (`PlayerCard`, `Waveform`, `TrackList`, `GlowTile`) as "special standalone components" copied into apps as raw source files.
2. **Shadcn-style source copying conflicted with Monok's product direction**: Copying `.tsx` and `.css` source files from `registry/sources/` into consumer `src/` trees forced apps to own component source maintenance, created a separate copy-only styling pattern (hardcoded `.mk-*` classes instead of `data-scope`/`data-part`), and implied an artificial boundary between "standard library components" and "featured market components".
3. **Design Packs were invisible as a first-class browsing axis**: Users could switch target platforms globally in the docs header, but had no equivalent global control to switch Design Styles (`Sculpted Solid`, `Liquid Glass`, `Nocturne`) across the live catalog.

## Decision

1. **One unified concept: Market**:
   - Eliminate the separate `Components` vs `Market` split. Every UI component in Monok UI lives in the **Market** (`/market/` and `/market/<slug>/`).
   - There is no concept of "featured/special components" versus "standard library components". Every component belongs to the same package-based component system; visual differentiation comes strictly from **Design Styles (Design Packs)** (`Sculpted Solid`, `Liquid Glass`, `Nocturne`, `Editorial`, and future packs).
2. **Package-only distribution for UI components (no shadcn-style source copying)**:
   - UI components are distributed exclusively as installable packages (`distribution: "package"`, e.g. `@monok-ui/react`, `@monok-ui/vue`, `@monok-ui/angular`, `@monok-ui/react-native`, `@monok-ui/mp`, `@monok-ui/wc`) paired with Design Pack stylesheets (`@monok-ui/design-*`).
   - `PlayerCard`, `Waveform`, `TrackList`, and `GlowTile` move out of `registry/sources/nocturne/` into official Web component packages (`@monok-ui/react`, `@monok-ui/vue`, `@monok-ui/angular`) using standard `data-scope` and `data-part` attributes, with styles shipped inside `@monok-ui/design-sculpted-solid`, `@monok-ui/design-liquid-glass`, and `@monok-ui/design-nocturne`.
   - `registry/sources/` is removed. All UI component manifests declare `distribution: "package"`. Native OS library code (`@monok/native-services` Swift/Kotlin) remains distinct from UI components where OS build integration requires native source files.
3. **Global Design Style switcher**:
   - The documentation and market site exposes a global **Design Style** selector directly beside the **Platform** selector in the header.
   - Switching design styles updates live component previews across Web (`Sculpted Solid`, `Liquid Glass`, `Nocturne`), React Native (`Sculpted Solid`, `Liquid Glass`), uni-app (`Sculpted Solid`, `Liquid Glass`), and plain HTML Web Components (`Sculpted Solid`, `Liquid Glass`, `Nocturne`), while preserving isolated site chrome and clearly indicating fallback when a partial Design Pack (such as `Nocturne`) does not yet style a given component.
   - Every previously published `/components/` and `/components/<slug>/` URL redirects permanently to `/market/` and `/market/<slug>/`.

## Alternatives considered

1. **Keep both `Components` (npm packages) and `Market` (copy-paste source)**:
   - Rejected because it splits user mental models, forces duplicate authoring conventions (`data-scope`/`data-part` vs hardcoded classes), and turns Monok UI into a traditional component library with an unrelated shadcn sidecar instead of a coherent multi-style marketplace.
2. **Convert the entire component library to shadcn-style source copying**:
   - Rejected by explicit product direction: Monok UI is package-based so users get clean dependency upgrades, strict cross-framework parity, and zero boilerplate dumped into application `src/` folders.
3. **Ship style-specific components as separate per-design npm packages (e.g., `@monok-ui/nocturne-react`)**:
   - Rejected because `PlayerCard`, `Waveform`, `TrackList`, and `GlowTile` have behavior independent of visual styling; separating structure (`@monok-ui/react`, `@monok-ui/vue`, `@monok-ui/angular`) from visual skins (`@monok-ui/design-*`) lets the exact same component switch seamlessly between Sculpted Solid, Liquid Glass, and Nocturne.

## Consequences

- **Simpler contributor & consumer contract**: Every UI component uses `data-scope`/`data-part`, ships in framework packages, and gets styled in Design Packs. Zero source-copy drift or `registry/sources/` hash maintenance for UI components.
- **Real Design Pack coexistence proven in production**: Loading `sculpted-solid`, `liquid-glass`, and `nocturne` stylesheets together on the docs site continuously exercises `--mk-<design>-*` scoping isolation in real browsers.
- **Incremental style pack growth**: Partial packs like `Nocturne` can ship styles for an initial set of components (`Button`, `PlayerCard`, `Waveform`, `TrackList`, `GlowTile`) and expand component coverage over time without requiring separate component packages or special-case site architecture.
