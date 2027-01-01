# Known Issues and Skipped Checks

What was left open during the move to [independent styles and feature components](../.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md). Nothing here has to be done now. The project owner decided on 2027-01-02 to finish the move first, because all components get a new design later. Remove an entry when it is done.

## 1. Checks that are skipped for now

Required for every change: `pnpm run build`, `pnpm run typecheck`, `pnpm test` and `pnpm run verify`.

These are skipped until the components are redesigned. The tests stay in the repository, and CI still runs the first two after a push.

| Check | What it finds | How to run it |
| --- | --- | --- |
| Browser tests | Clicks, keyboard, focus, screen reader semantics, contrast | `pnpm run test:browser`. `ENGINE=firefox` or `ENGINE=webkit` changes the browser |
| Install trial | Packages that do not install or build in an empty app | `pnpm --filter @monok-ui/conformance run test:install` |
| Pictures of old and new components | Looks that changed in the move | No command. It was only started for the two styles |
| Documentation site | Pages and examples that no longer build | `pnpm run verify` in the `monok-ui.github.io` repository |

The browser tests (Chromium), the install trial and the documentation site last passed on 2027-01-02, for the commit that removed uni-app and Web Components. Everything after that commit was not checked this way.

Before a browser run, check that the port in `MONOK_TEST_PORT` and the next one are free. If another program uses the port, every test fails with `Download is starting`.

## 2. Documentation site

The site imports `@monok-ui/react`, `vue`, `angular`, `react-native` and the packages in `design-packs/`. Step 7 removes them, and the site does not build after that. Its workflow runs every day and on every push there, so it will report failures. The pages that are online stay as they are.

To do: use the packages in `styles/` and `components/` in the examples, props tables and previews, and turn the style switcher into a way to browse another style.

## 3. Tests that fail now and then

The first three also failed on the code from before the move. All were seen in WebKit.

| Test | What is known |
| --- | --- |
| CommandPalette "opens from anywhere" (React) | The shortcut is bound after the first paint, so a key pressed right away may be lost. Binding it in a layout effect passed 20 repeats, but was not tested enough and is not in the code |
| PullToRefresh (React) | The second refresh is not counted. The counter in the test page writes its entry twice in StrictMode. Correcting that did not fix the test. Cause unknown |
| Search field (Angular) | Escape does not clear the text. Reading the text from the field instead of the last snapshot did not help. Cause unknown |
| PlayerCard and TrackList on Angular | Pages time out, also in Chromium and Firefox. See section 4 |

## 4. Lucide icons in Angular

`@lucide/angular` 1.98 is one file of 12.5 MB with about 2,230 declarations. The Angular test pages compiled all of them in the browser. Loading the file this way took 9.8 seconds in Node, and a test may take 15. This is the likely cause of the timeouts, but it was not confirmed.

- A Vite plugin that links the file first and keeps only the icons in use comes with the two styles. Whether it ends the timeouts was not tested.
- Nobody has measured whether a production build of an Angular app contains icons it does not use. Check this before the packages are published.

## 5. Left open in the code

- **Styles lose against plain CSS of an app.** The CSS of both styles is inside `@layer`, so any rule outside a layer wins, such as `button { background: red }`. The four feature components have no layer for this reason.
- **`data-scope` and `data-part` are still on the elements** of both styles. `@monok-ui/dom` and the tests find elements by them. The architecture note wants them gone.
- **Vue, Angular and React Native keep several components in one file**, such as `popups.ts`. Every component has its own import path, but not its own source file.
- **14 `as unknown` casts** came along from the old code.
- **`react-native-svg` 15.16 does not bundle with React Native 0.79.** The install trial uses 15.11.2. The packages accept versions 12 to 15, so an app can still install one that fails.
- **React Native was only tested in a browser**, through `react-native-web`. The React Native versions of GlowTile, PlayerCard, Waveform and TrackList are new and have never run on iOS or Android.

## 6. Later

- The new design of all components.
- A low-code builder with live preview, and translations of built-in text. Both are prepared for in the architecture note, sections 2 and 8.
- uni-app and Web Components. What was found out about them is under "Alternatives considered" in the same note.
- Publishing to npm.
