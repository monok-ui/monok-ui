---
name: monok-use
description: Discover, inspect, compare, and install Monok UI styles, feature components, and native services using @monok-ui/mcp and the monok CLI.
---

# Using Monok UI

Monok UI distributes **styles** (`styles/*`) and **feature components** (`components/*`) as npm packages targeting React, Vue, Angular, and React Native (`>= 0.79`). Charts, rich-text editors, whole pages, and templates are out of scope.

## Discovery & installation

### MCP tools (`@monok-ui/mcp`)

- `search_components`: search by `query`, `framework`, `platform`, `style`, `kind` (`style | component | native-service`), `maturity`, or `verifiedOnly`.
- `get_component_manifest`: read a work manifest (`liquid-glass`, `player-card`), a single component inside a style (`liquid-glass/button`), or `@monok/native-services`.
- `plan_install`: return the npm install command, usage imports, and native capability requirements without running scripts.
- `validate_manifest`: validate a schema v2 `WorkManifest` or native-service manifest against MIT and supply-chain safety rules.
- `compare_styles`: compare independent styles (prefix, origin, platforms, component count, dependencies).

### CLI (`@monok-ui/cli`)

```sh
monok list --framework react
monok search toast
monok inspect liquid-glass/button
monok add liquid-glass/button --dry-run
monok add player-card
monok add native-services --framework swift --platform ios --dry-run
monok status
monok stats
```

- Bare ambiguous names (e.g., `monok add button`) list matching styles so you pick explicitly (`liquid-glass/button` or `cozy-island/button`).
- All UI works install strictly via your package manager with `--ignore-scripts`. Source copying applies only to `@monok/native-services`.
- Check [`registry/llms.txt`](../../registry/llms.txt) for a concise registry overview.

## Composition rules

- Liquid Glass and Cozy Island are for React only. For Vue, Angular and React Native, only the four feature components (`glow-tile`, `player-card`, `track-list`, `waveform`) and native services are available.
- Works are independent: import per-component subpaths (e.g., `@monok-ui/liquid-glass/react/button`) and `@monok-ui/liquid-glass/styles.css`.
- Styles follow `data-theme="light"` or `data-theme="dark"` on an ancestor and the system setting without one; Cozy Island also has `ThemeProvider` and `messages` on components or the provider.
- Keep charts and rich-text editors from third-party libraries cleanly composed inside Monok containers.
