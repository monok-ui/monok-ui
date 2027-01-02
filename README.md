# Monok UI

100% MIT-licensed, open-source component marketplace and runtime ecosystem targeting **React**, **Vue**, **Angular**, and **React Native**, backed by **AI Skills & MCP** discovery and authoring.

- **Inward dependency flow**: `Market → works → optional tools`
- **Two kinds of work**: independent **styles** (`styles/*`) and standalone **feature components** (`components/*`)
- **Distribution**: npm packages only (source file copying is limited to `@monok/native-services` Swift/Kotlin files)
- **Out of scope**: charts / data visualization engines, rich-text (WYSIWYG) editors, whole pages, and templates

## Workspace layout

```text
styles/
  cozy-island/          @monok-ui/cozy-island (prefix: island, 52 components, React only)
  liquid-glass/         @monok-ui/liquid-glass (prefix: glass, 35 components, React only)
  sculpted-solid/       @monok-ui/sculpted-solid (prefix: solid, 62 components)
  nocturne/             unfinished source material (no package.json or manifest.json)
  editorial/            unfinished source material (no package.json or manifest.json)
components/
  glow-tile/            @monok-ui/glow-tile (feature component)
  player-card/          @monok-ui/player-card (feature component)
  track-list/           @monok-ui/track-list (feature component)
  waveform/             @monok-ui/waveform (feature component)
packages/
  core/                 @monok-ui/core (zero-DOM ES2022 state machines)
  dom/                  @monok-ui/dom (overlay manager, positioning, keyboard/focus helpers)
  adapters/             @monok-ui/adapters (framework glue for React, Vue, Angular, RN)
  tokens/               @monok-ui/tokens (token compiler & WCAG contrast utilities)
  build/                @monok-ui/build (monok-build CLI & withoutDir transform)
  registry-schema/      @monok-ui/registry-schema (schema v2 types & validators)
  cli/                  @monok-ui/cli (monok CLI)
  mcp/                  @monok-ui/mcp (stdio MCP server)
  conformance/          @monok-ui/conformance (tests & Playwright suites)
native/
  ios/                  Swift MonokNativeCore services
  android/              Kotlin MonokNativeCore services
  bridges/rn-native/    @monok-ui/rn-native Expo Modules bridge
  manifest.json         @monok/native-services manifest
registry/               Generated index.json (schema v2), llms.txt, verifications/
skills/                 Official Agent Skills (monok-use, monok-author)
examples/apps/          expo-rn-starter (React Native / Expo example)
```

## Quick start

```tsx
import { Button } from '@monok-ui/liquid-glass/react/button';
import '@monok-ui/liquid-glass/styles.css';

export function Example() {
  return <Button variant="filled" onClick={() => console.log('saved')}>Save</Button>;
}
```

See [docs/INTEGRATION.md](./docs/INTEGRATION.md) for React, Vue, Angular, and React Native examples.

## Commands

```sh
pnpm install            # Install workspace dependencies
pnpm run build          # Build packages, styles, feature components, and rn-native
pnpm run build:registry # Regenerate registry/index.json and registry/llms.txt
pnpm run typecheck      # Strict TypeScript check across all workspace packages
pnpm test               # Run conformance, schema, CLI, MCP, and rn-native tests
pnpm run verify         # Run mechanical verification gates
```

## Documentation

- [Integration](./docs/INTEGRATION.md): use a style or a component in an app
- [Authoring](./docs/AUTHORING_WORKS.md): make a new style or feature component
- [Architecture](./docs/ARCHITECTURE.md): how the parts fit together
- [Native](./docs/NATIVE_ARCHITECTURE.md): Swift and Kotlin services, and the device checklist
- [Testing](./docs/TESTING.md): checks, gates and maturity levels
- [Defensive patterns](./docs/DEFENSIVE_PATTERNS.md): mistakes to avoid, and design values
- [Known issues](./docs/KNOWN_ISSUES.md): what is open, skipped or planned
- [Decisions](./.agents/notes/README.md): why things are the way they are
- [Documentation rules](./docs/AGENTS.md): which file owns what
- [Contributing](./CONTRIBUTING.md)

## License

MIT
