# Agent Note: Independent Styles and Feature Components

Status: proposed — accepted by the project owner on 2027-01-02, in progress (section 11)

This replaces two notes: [collections and component market](../../archived/architecture/2026-12-28-collections-and-component-market.md), and the style model in [unified Market](../../implemented/architecture/2027-01-01-unified-market-package-distribution-and-style-switching.md). One Market and npm-only distribution stay. It also changes the [native boundaries](./2026-12-26-shared-native-services-and-platform-boundaries.md) proposal, which put off native views.

## Problem

Monok UI is meant to grow to dozens or hundreds of styles, plus components made for one situation. The current structure works against that:

- Every style restyles the same components, so all styles share one structure and one API. A style that needs another structure does not fit: Editorial already needs its own `EditorialButton`.
- PlayerCard, Waveform, TrackList and GlowTile belong to no style, yet each is styled three times.
- The React, Vue and Angular packages depend on Sculpted Solid and ship its stylesheet, so one style is built into all of them.

## Proposal

### 1. Two kinds of work

| Kind | What it is | Example |
| --- | --- | --- |
| **Style** | A set of components designed together | Liquid Glass |
| **Feature component** | One component for one situation, with its own design | PlayerCard |

Both are called a *work* below. Every work is independent:

- It owns its structure, API, styles and motion. Two styles can both have a `Button` with nothing in common.
- It decides which components it has. There is no required list and no base component.
- It never imports another work. PlayerCard uses Waveform today, so it gets its own copy of that part.
- How an app combines works is up to the app.
- It may take after a known product and use a name people recognize, as Liquid Glass does. Artwork, icons and code are not copied.

A feature component is at most one section of a page. Whole pages and templates are out of scope, as are chart engines and rich-text editors.

Changing the style of an app means importing another package and adapting the code. This is accepted.

### 2. What every work must do

1. **Leave the rest of the page alone.** Everything it adds carries its own prefix (section 4).
2. **Work alone.** A feature component needs no style, and no work needs a Monok provider around the app.
3. **Support every platform in the end**: React, Vue, Angular and React Native. uni-app and Web Components are put off (see the alternatives). HarmonyOS is not a target.
4. **Look and read the same on every platform.** Looks and prop names match. Only system gestures, such as Android's back, follow the platform.
5. **Adapt to width, never to the kind of device.** An ActionSheet can sit at the bottom of a narrow window and in the middle of a wide one, on a phone or a PC alike. Overlays go by the width of the window, parts inside a page by the room they have. Touch or mouse only changes the size of hit areas and hover effects.
6. **Take icons from Lucide** (section 6).
7. **Ship English text only.** All built-in text of a work sits in one place, and props can replace it, so translations can be added later without changing components. Right-to-left layout stays supported.
8. **Pass its own acceptance tests** on each platform it names: keyboard, screen reader semantics, text contrast of 4.5:1 and reduced motion.

Light and dark mode are up to the work. It can have one of them.

**Order of platforms.** A work starts on one platform: React, or React Native when it depends on native code. The project owner judges how it looks there. Only after that approval does it go to the others.

### 3. Packages

One package per work, with one entry per platform:

```ts
import { Button } from '@monok-ui/liquid-glass/react';
import { PlayerCard } from '@monok-ui/player-card/react';
import '@monok-ui/liquid-glass/styles.css';
```

- Single components keep their own path, such as `@monok-ui/liquid-glass/react/button`, because Metro does not remove unused exports.
- Frameworks are optional peer dependencies, so a Vue app is not asked to install React.
- A work may use third-party libraries with a permissive license, such as Three.js. They are dependencies of that work alone.
- React Native needs package `exports`, which Metro turns on by default from React Native 0.79. The minimum rises from 0.73 to 0.79, the version the acceptance app already uses.

```text
styles/<name>/          One style
components/<name>/      One feature component
  SPEC.md               What makes it different from the others
  manifest.json         What the Market, MCP and llms.txt read
  src/{react,vue,angular,react-native}/
  src/shared/           Code and CSS its platforms share
  native/{ios,android}/ Its own native views, if it has any
  examples/  tests/
packages/               Optional tools, registry, MCP, test helpers
native/                 Shared system services in Swift and Kotlin
```

### 4. Names that cannot collide

Two styles cannot be used together today: none of the 127 Angular selectors has a style in its name. An Angular template that imports both buttons fails, because two components match the same tag.

| What | Form |
| --- | --- |
| CSS classes, variables and keyframes | `mk-glass-button`, `--mk-glass-*` |
| Angular tags | `<mk-glass-button>`, `<mk-player-card>` |
| Swift and Kotlin classes, native view names | `MonokGlassSlider` |

Classes replace `[data-mk-design] [data-scope][data-part]`, because those selectors let an outer style win inside a nested one.

### 5. Optional tools

A work uses these when they help, and writes its own when they do not. Only code that is hard to get right stays: overlays, focus, keyboard navigation, dragging and date calculations. The rest is removed once no work uses it.

- `core`: state machines without DOM access.
- `dom`: keyboard, focus, positioning and overlays. It stops writing `data-scope` and `data-part` once the old packages are gone, because looks are not its concern.
- `adapters`: one entry per framework for the code that connects `core` and `dom` to it, such as `useMachine`, portals and the Angular directives. It now sits inside the framework packages, and would otherwise be copied into every style.
- `tokens` and a build package: the token compiler and the right-to-left transform. Liquid Glass imports the second from inside Sculpted Solid today.

**One exception is not optional.** Overlays of all works share one `OverlayManager`, or one Escape closes two of them and focus traps fight. Today it is a variable inside `@monok-ui/dom`. Works are released separately, so an app can end up with two versions of `dom` and two managers. The manager moves onto the document under a `Symbol.for` key, with an interface that only grows.

### 6. Icons

Icons come from [Lucide](https://lucide.dev). Drawing them by hand is not allowed, whether as SVG, as shapes made of views or as characters such as `▾` and `×`. A gate checks this.

| Platform | Package |
| --- | --- |
| React, Vue, Angular | `lucide-react`, `@lucide/vue`, `@lucide/angular` |
| React Native | `lucide-react-native`, which needs `react-native-svg` |

SVG stays allowed for graphics that are not icons, such as the bars of a waveform or the refraction of glass. Apps can pass their own icons to any component.

### 7. Native code

- **System services** in `native/` all stay. Components will build on them. There is one copy per app, as today.
- **Native views** are new. A work can draw a part in Swift and Kotlin when the built-in components of React Native cannot reach the look or the speed.
- On the web, the same component is built with web technology.

### 8. Registry, CLI and MCP

- One manifest per work. A style's manifest lists its components, each with its `ai` text and platforms.
- Names carry no style: `solid-button` becomes `button` inside Sculpted Solid.
- `monok add` runs the package manager. Copying files stays only where a native build needs them.
- The Market filters by kind, platform and purpose. Its global style switcher becomes a way to browse another style.
- Every component ships a machine-readable description of its props and examples, generated from the source. The documentation site already extracts props this way. A low-code builder with live preview is planned for later and will read the same data. It is not part of this work.

### 9. What happens to existing code

| Now | Then |
| --- | --- |
| Sculpted Solid, Liquid Glass | Two styles, each with its own components |
| PlayerCard, Waveform, TrackList, GlowTile | Four feature components in their Nocturne look. The other two looks are dropped |
| Nocturne, Editorial | Moved to `styles/`, marked unfinished, not in the Market |
| Hand-drawn icons | Replaced by Lucide as each component moves |
| Chinese and Arabic built-in text | Dropped as each component moves |
| Components without acceptance, most of them in `waveN` files | Not moved. Removed in step 7. The owner confirmed this on 2027-01-02, because the components get a new design. Git history keeps them |
| Components in `packages/{react,vue,angular,react-native}`, and `packages/styles` | Removed once both styles have moved |
| `packages/mp`, `packages/wc`, the uni-app bridge in `native/` | No new work. Removed in step 7, confirmed by the owner on 2027-01-02. Git history keeps them |

Nothing is published, so there are no compatibility layers.

### 10. Changes to AGENTS.md

| Rule | Change |
| --- | --- |
| Inward dependency flow | `Market → works → optional tools`. Works never import each other |
| Design language isolation | Replaced by the prefixes in section 4 and the shared `OverlayManager` |
| Unified Market & package-only | One Market with two kinds of work. npm only, no source copying |
| Per-component subpaths | Same rule, in the form of section 3 |
| AI-native metadata | One manifest per work, with `ai` text for each component |
| Contrast & visual polish | 4.5:1 stays for everyone. The Sculpted Solid rules move to its own spec. There is no default style |
| Native sharing boundary | System services stay shared. Works may add native views for React Native |
| Product scope | Adds: no whole pages or templates |
| Supported platforms | React, Vue, Angular and React Native. The rules for mini-programs and Web Components go when their packages do |
| New: platform order | One platform first. The owner approves the look, then the others follow |
| New: width | Layout depends on width, never on the kind of device |
| New: icons | Lucide only, nothing drawn by hand |
| New: text | English only, replaceable through props |

The rules on zero-DOM `core`, the Style IR, single ownership of native services, fallbacks, supply chain and runtime code stay.

### 11. Order of work

1. Update `AGENTS.md`, `docs/` and the replaced notes. Done.
2. Prepare the tools: `OverlayManager` on the document, `adapters`, the build package, and gates for prefixes, imports between works and icons. Done.
3. Move **GlowTile** to all four platforms. It is the smallest work, so it proves the package layout cheaply.
4. Move **Liquid Glass**.
5. Move **Sculpted Solid** the same way.
6. Move PlayerCard, Waveform and TrackList.
7. Remove the old packages and manifests. Update the CLI, MCP, skills and documentation site.

**Steps 3 to 5 move what exists and redesign nothing.** The owner decided this on 2027-01-02, because the components get a new design later. Looks and behavior stay as they are, known defects included, and the approval of looks on the first platform starts with that new design. New works follow the order of platforms in section 2.

The old packages keep working until step 7. Each step ends with the gates and tests passing, apart from tests that already failed before it.

## Alternatives considered

- **One set of components, many skins (the current model).** Rejected: every style ends up as the same button in other colors.
- **Shared API, free structure.** Rejected: a button that works differently would still have to fit props made for another one.
- **A required list of components per style.** Rejected: it forces a style to contain parts it has no idea for.
- **Feature components that follow the app's theme.** Rejected: how works are combined is the app's business.
- **One package per style and platform**, such as `@monok-ui/liquid-glass-react`. Rejected: four packages per work, to be released together each time.
- **uni-app now.** Put off by the owner. If it returns, it should be as uni-app x: only nvue pages of uni-app can hold native views, DCloud [stopped maintaining nvue in 2024](https://doc.dcloud.net.cn/uni-app-x/), and support for uni-app's App platform ends in early 2027. Three things need a trial first: installing components from npm, sharing one native view with React Native through [`native-view`](https://doc.dcloud.net.cn/uni-app-x/component/native-view.html), and an icon adapter, because Lucide has no package for it.
- **Web Components now.** Put off by the owner. If they return, a Select in a shadow root needs a trial first. In the light DOM it would create nodes inside markup another framework owns.
- **Native looks per device**, such as a bottom sheet on every phone. Rejected: a wide phone window and a narrow PC window would both get the wrong layout.
- **Each style carries its own copy of the tools.** Rejected: a fix in focus handling would have to be repeated in every style.

## Acceptance criteria

- Liquid Glass and Sculpted Solid run on one page on every platform, and each looks the same as it does alone.
- With a dialog of each style open, built against two versions of `dom`, Escape closes only the top one.
- GlowTile installs into an empty app on each platform, without a provider or a style.
- No work imports another, every class, variable and tag carries its prefix, and no icon is drawn by hand. Gates check all three.
- At the same width, a component has the same layout on a phone and a PC.
- A new style is added without a change to `packages/`.

## Risks

- **Fixes in components are repeated per style.** Behavior that is hard to get right belongs in the tools, and tests cover the rest. The browser suite runs for two styles through shared scenes today. Each work will need its own scenes, with shared checks such as "this select works by keyboard".
- **Native views are unproven here.** The native code only calls system services today. The first work that needs a view starts with a small trial on iOS and Android.
- **Liquid Glass is also the name of Apple's design language.** It is kept on purpose, because people recognize it. Our page must not suggest that it comes from Apple.
- **Styles may drift into lookalikes.** With hundreds of styles made by AI, each one needs a `SPEC.md` that says what makes it different, and the owner's approval.
