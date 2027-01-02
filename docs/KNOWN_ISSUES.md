# Known Issues and Skipped Checks

What is open, skipped or planned. Nothing here has to be done now: all components get a new design, and much of this goes away with it. Remove an entry when it is done.

## 1. Checks that are skipped for now

Skipped until the components are redesigned. The tests stay in the repository, and CI still runs the first two after a push.

| Check | What it finds | How to run it |
| --- | --- | --- |
| Browser tests | Clicks, keyboard, focus, screen reader semantics, contrast | `pnpm run test:browser`. `ENGINE=firefox` or `ENGINE=webkit` changes the browser |
| Install trial | Packages that do not install or build in an empty app | `pnpm --filter @monok-ui/conformance run test:install` |
| Pictures of old and new components | Looks that changed in the move | No command (script deleted after migration) |
| Documentation site | Pages and examples that no longer build | `pnpm run verify` in the `monok-ui.github.io` repository |

Browser projects run per work (`browser/works/<name>/`), plus style coexistence. Liquid Glass and Cozy Island have unit tests; feature components have web, Angular, Vue and React Native browser tests. The install trial covers Cozy Island (React), PlayerCard (React, Vue, Angular, React Native) and the MCP server. Nothing ships for Vue, Angular and React Native styles right now.

Before a browser run, check that the port in `MONOK_TEST_PORT` and the next one are free. If another program uses the port, every test fails with `Download is starting`.

## 2. Documentation site

Cozy Island and Liquid Glass are shown in their own examples on React; feature components are shown on all four platforms. Pages and examples are checked by `pnpm run verify` in `monok-ui-docs`.

- **Only Liquid Glass has library pages of its own** (`/liquid-glass/`). Its components are also still in the Market, and each page there and here shows one example.


## 3. Left open in the code

- **No work ships Vue, Angular or React Native styles.** Only the four feature components and native services target those platforms until a new style is built for them.
- **`@monok-ui/dom` helpers still emit `data-scope` and `data-part` and include connectors (`actions.ts`, `action-sheet`, etc.) that no current work uses.**
- **No machine-readable description of props.** The architecture plan asked for one per component, generated from the source, and the low-code builder needs it. The manifests list only names, texts for AI and imports. The documentation site has a script that reads props from the source and could be a start.
- **7 `as unknown` casts** are in Liquid Glass and Cozy Island.
- **Liquid Glass and Cozy Island are React only.** Vue, Angular and React Native follow after the project owner has approved the look on React.
- **Liquid Glass has no toast, popover, table, tabs with panels, date picker** and other parts that Glisse does not have.
- **The AI chat components were not tried with a real screen reader, in Firefox or on a phone.**
- **A Menu of Liquid Glass opens in place**, so an ancestor with `overflow: hidden` cuts it off. ContextMenu and Combobox open at the end of the page.
- **The issue forms set labels that do not exist on GitHub**: `triage`, `request/component`, `request/style` and `request/platform`. GitHub leaves them out without a warning.
- **`react-native-svg` 15.16 does not bundle with React Native 0.79.** It is an optional peerDependency (`^12.0.0 || ^13.0.0 || ^14.0.0 || ^15.0.0`), so an app can still install a version that fails. The install trial uses 15.11.2.
- **React Native was only tested in a browser** via `react-native-web`. The React Native versions of GlowTile, PlayerCard, Waveform and TrackList are new and have never run on iOS or Android.

## 4. Later

In the order that makes sense today:

1. New design of all components, style by style.
2. New look for the Market and library pages for Cozy Island on the documentation site.
3. A React Native style work and device checklist in [NATIVE_ARCHITECTURE.md](./NATIVE_ARCHITECTURE.md#device-checklist), and a Gradle build in CI.
4. Publishing to npm. Nothing is published yet.
5. Low-code builder with live preview, and translations of built-in text.
6. uni-app x and Web Components, if they are wanted again. The [architecture note](../.agents/notes/implemented/architecture/2027-01-02-independent-styles-and-feature-components.md) says what was found out.
