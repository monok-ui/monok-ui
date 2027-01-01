# Known Issues and Skipped Checks

What was left open during the move to [independent styles and feature components](../.agents/notes/implemented/architecture/2027-01-02-independent-styles-and-feature-components.md). Nothing here has to be done now. The project owner decided on 2027-01-02 to finish the move first, because all components get a new design later. Remove an entry when it is done.

## 1. Checks that are skipped for now

Required for every change: `pnpm run build`, `pnpm run typecheck`, `pnpm test` and `pnpm run verify`.

These are skipped until the components are redesigned. The tests stay in the repository, and CI still runs the first two after a push.

| Check | What it finds | How to run it |
| --- | --- | --- |
| Browser tests | Clicks, keyboard, focus, screen reader semantics, contrast | `pnpm run test:browser`. `ENGINE=firefox` or `ENGINE=webkit` changes the browser |
| Install trial | Packages that do not install or build in an empty app | `pnpm --filter @monok-ui/conformance run test:install` |
| Pictures of old and new components | Looks that changed in the move | No command (script deleted after migration) |
| Documentation site | Pages and examples that no longer build | `pnpm run verify` in the `monok-ui.github.io` repository |

Before the checks were cut on 2027-01-02:
- **Ran and passed:** `styles-coexist` (6/6 across React, Vue, Angular), `sculpted-solid` React (`tab-bars` 16/16, `components` 154/159, 5 skipped), `liquid-glass` React (`tab-bars` 16/16, `Glass motion` 3/3, `dialog`/`alertdialog` axe 4/4), and Angular `works-player-card` / `works-track-list` `--repeat-each=3` in Chromium (51/51, 20.0s) and WebKit (51/51, 1.1m).
- **Never run:** Vue, Angular, and React Native acceptance suites for the new style packages; picture/computed-style diff script across all platforms.
- **Last failing browser test:** `liquid-glass` React `components.spec.ts` `Liquid Glass follows the nearest text direction` (failed because the test previously built `[data-mk-design="glass"]` / `--mk-sheet-x` elements; updated in step 7 to `.mk-glass .mk-glass-dialog-content` and `--mk-glass-sheet-x`, not re-run).

Before a browser run, check that the port in `MONOK_TEST_PORT` and the next one are free. If another program uses the port, every test fails with `Download is starting`.

## 2. Documentation site

The site imported `@monok-ui/react`, `vue`, `angular`, `react-native`, and `design-packs/*`. Step 7 removed them, so the site does not build until updated to import `styles/*` and `components/*`.

## 3. Tests that fail now and then

The first three also failed on the code from before the move. All were seen in WebKit.

| Test | What is known |
| --- | --- |
| CommandPalette "opens from anywhere" (React) | The shortcut is bound after the first paint, so a key pressed right away may be lost. Binding it in a layout effect passed 20 repeats, but was not tested enough and is not in the code |
| PullToRefresh (React) | The second refresh is not counted. The counter in the test page writes its entry twice in StrictMode, but correcting that did not fix the test. Cause unknown |
| Search field (Angular) | Escape does not clear the text. Reading the text from the field instead of the last snapshot did not help. Cause unknown |

## 4. Lucide icons in Angular

`@lucide/angular` 1.98 ships a single 12.5 MB FESM file with ~2,230 partial declarations. Previously, Angular test pages JIT-compiled the whole file in the browser.

- **Dev/test Vite linker fix (`packages/conformance/browser/angular-linker-plugin.mjs`):** prunes `@lucide/angular` to workspace-imported icons and runs `@angular/compiler-cli/linker/babel` with disk caching (returning `map: { mappings: '' }` to prevent Vite from inlining the 8.67 MB original sourcemap).
  - Load time before: `/works/player-card/angular.html` **4,890 ms** (12.33 MB decoded), `/works/track-list/angular.html` **4,922 ms** (12.33 MB decoded).
  - Load time after: cold **1,555 ms** / **116 ms**, warm **111 ms** / **104 ms** (**202 KB** decoded — 44–47× faster, 61× smaller).
  - `works-player-card-angular` and `works-track-list-angular` with `--repeat-each=3` passed **51/51** in Chromium (20.0s) and **51/51** in WebKit (1.1m) with zero hangs or timeouts.
- **Real Angular 19 CLI production build (`@monok-ui/player-card/angular`):**
  - Without PlayerCard: **124.5 KB JS (42.3 KB gz)**, 0.0 KB CSS.
  - With PlayerCard: **184.9 KB JS (58.8 KB gz)**, 10.2 KB CSS (2.3 KB gz) — delta +60.4 KB JS (+16.5 KB gz).
  - **0 unused Lucide icons bundled** (only `skip-back`, `skip-forward`, `play`, and `pause` remain).

## 5. Left open in the code

- **Styles lose against plain CSS of an app.** Both styles wrap CSS in `@layer`, so any unlayered rule wins. The four feature components have no `@layer`.
- **`data-scope` and `data-part` are still on elements** of both styles because `@monok-ui/dom` and browser tests find elements by them.
- **Vue, Angular, and React Native keep several components in one source file** (e.g., `popups.ts`), with per-component subpath entry wrappers.
- **ActionSheet sits at the bottom at every width.** The rule in `AGENTS.md` wants it to follow the width of the window. Do this with the redesign.
- **No machine-readable description of props.** The architecture plan asked for one per component, generated from the source, and the low-code builder needs it. The manifests list only names, texts for AI and imports. The documentation site has a script that reads props from the source and could be a start.
- **14 `as unknown` casts** carried over from the old code.
- **`react-native-svg` 15.16 does not bundle with React Native 0.79.** It is an optional peerDependency (`^12.0.0 || ^13.0.0 || ^14.0.0 || ^15.0.0`), so an app can still install a version that fails. The install trial uses 15.11.2.
- **React Native was only tested in a browser** via `react-native-web`. The React Native versions of GlowTile, PlayerCard, Waveform and TrackList are new and have never run on iOS or Android.

## 6. Later

In the order that makes sense today:

1. New design of all components, style by style.
2. Documentation site on the new packages.
3. Device checklist in [NATIVE_ARCHITECTURE.md](./NATIVE_ARCHITECTURE.md#device-checklist), and a Gradle build in CI.
4. Publishing to npm. Nothing is published yet.
5. Low-code builder with live preview, and translations of built-in text.
6. uni-app x and Web Components, if they are wanted again. The [architecture note](../.agents/notes/implemented/architecture/2027-01-02-independent-styles-and-feature-components.md) says what was found out.
