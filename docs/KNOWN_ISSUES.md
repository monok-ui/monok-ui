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

No full run of the browser tests has ended since the two styles became packages of their own. The Vue, Angular and React Native versions are the least tested. The shared suite tests Sculpted Solid. Liquid Glass has unit tests, and one browser test next to Sculpted Solid. The install trial covers Sculpted Solid and PlayerCard on all four platforms, and the MCP server.

Before a browser run, check that the port in `MONOK_TEST_PORT` and the next one are free. If another program uses the port, every test fails with `Download is starting`.

## 2. Documentation site

Only the home page has the new look. The Market and the component pages use the new packages but still look as before.

## 3. Tests that fail now and then

All were seen in WebKit, and all are older than the current packages.

| Test | What is known |
| --- | --- |
| CommandPalette "opens from anywhere" (React) | The shortcut is bound after the first paint, so a key pressed right away may be lost. Binding it in a layout effect passed 20 repeats, but was not tested enough and is not in the code |
| PullToRefresh (React) | The second refresh is not counted. The counter in the test page writes its entry twice in StrictMode, but correcting that did not fix the test. Cause unknown |
| Search field (Angular) | Escape does not clear the text. Reading the text from the field instead of the last snapshot did not help. Cause unknown |

## 4. Left open in the code

- **Styles lose against plain CSS of an app.** Sculpted Solid wraps its CSS in `@layer`, so any unlayered rule wins. Liquid Glass, Cozy Island and the four feature components have no `@layer`.
- **`data-scope` and `data-part` are still on elements** of Sculpted Solid because `@monok-ui/dom` and browser tests find elements by them.
- **Vue, Angular, and React Native keep several components in one source file** (e.g., `popups.ts`), with per-component subpath entry wrappers.
- **ActionSheet sits at the bottom at every width.** The rule in `AGENTS.md` wants it to follow the width of the window. Do this with the redesign.
- **No machine-readable description of props.** The architecture plan asked for one per component, generated from the source, and the low-code builder needs it. The manifests list only names, texts for AI and imports. The documentation site has a script that reads props from the source and could be a start.
- **9 `as unknown` casts** are in the two styles.
- **Liquid Glass and Cozy Island are React only.** Vue, Angular and React Native follow after the project owner has approved the look on React.
- **Liquid Glass has no toast, popover, table, tabs with panels, date picker** and other parts that Glisse does not have.
- **The AI chat components were not tried with a real screen reader, in Firefox or on a phone.**
- **A Menu of Liquid Glass opens in place**, so an ancestor with `overflow: hidden` cuts it off. ContextMenu and Combobox open at the end of the page.
- **The issue forms set labels that do not exist on GitHub**: `triage`, `request/component`, `request/style` and `request/platform`. GitHub leaves them out without a warning.
- **The AI texts of `native/manifest.json` name components that do not exist**, such as `@monok/solid-button`.
- **`react-native-svg` 15.16 does not bundle with React Native 0.79.** It is an optional peerDependency (`^12.0.0 || ^13.0.0 || ^14.0.0 || ^15.0.0`), so an app can still install a version that fails. The install trial uses 15.11.2.
- **React Native was only tested in a browser** via `react-native-web`. The React Native versions of GlowTile, PlayerCard, Waveform and TrackList are new and have never run on iOS or Android.

## 5. Later

In the order that makes sense today:

1. New design of all components, style by style.
2. New look for the Market and the component pages of the documentation site.
3. Device checklist in [NATIVE_ARCHITECTURE.md](./NATIVE_ARCHITECTURE.md#device-checklist), and a Gradle build in CI.
4. Publishing to npm. Nothing is published yet.
5. Low-code builder with live preview, and translations of built-in text.
6. uni-app x and Web Components, if they are wanted again. The [architecture note](../.agents/notes/implemented/architecture/2027-01-02-independent-styles-and-feature-components.md) says what was found out.
