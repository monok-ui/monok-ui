# Agent Note: Collections, and a Market of Components in Their Own Styles

Status: archived — replaced by [independent styles and feature components](../../proposed/architecture/2027-01-02-independent-styles-and-feature-components.md)

Builds on the [marketplace proposal](../../proposed/architecture/2026-12-26-open-component-marketplace-and-registry.md). It changes what we collect and how it is grouped. The registry, CLI and lockfile stay as described there.

## Problem

The goal is one place to take finished components from, so that starting a project no longer means comparing libraries. Three things stand in the way:

- **A look has no clear place.** A theme changes colors. A Design Pack restyles shared components, but has no room for parts of its own. Nocturne needs both: its own button, and a player that no other collection has.
- **Looks are listed as components.** The registry has `solid-button`, `liquid-glass-button` and `editorial-button`. With twenty styles, one button would fill twenty places.
- **The registry is large and unproven.** On 2026-12-28 it held 262 manifests with 733 implementations: 505 `experimental`, 228 `preview`, none `stable`. Some entries are helper functions, and some do the same job as another entry. Nothing is on npm, and the CLI reads only a local registry folder.

## Proposal

### 1. Position

Monok collects components of every kind, in styles of their own. Ant Design and Element are widely used already, so we do not make their styles. We do make components that they also have, such as a cascader or a calendar.

### 2. Terms

| Term | Meaning | Example |
| --- | --- | --- |
| **Component** | One need, with one API and one behavior. Listed once, under a name without a style | Button, PlayerCard |
| **Style** | How a component looks and moves in one collection. A component can have many | The Nocturne button |
| **Collection** | A complete style. It covers the common components and may add its own | Nocturne |
| **Base** | Shared behavior, keyboard support and accessibility | `core`, `dom` |

A collection ships its tokens and shared styles as a Design Pack. Presets and light or dark mode are settings inside a collection. To tell a component from a style, take away color and light: if no structure or behavior of its own is left, it is a style.

### 3. What gets in

A component or style is listed when all of these hold:

1. It has a look of its own and does not imitate Ant Design or Element.
2. No listed component does the same job. If a better one arrives, it replaces the old one. A new look is a style of the existing component.
3. It is something to see or use. Helper functions belong to Base and are not listed.
4. Its origin and license are recorded: written here, a wrapper around a named library, or adapted from named MIT-compatible code with its notice. A look seen elsewhere may inspire a component. Its artwork, names and code are not copied.
5. It installs alone and changes nothing outside itself, so it also works in an app that uses another library.
6. It passes its acceptance checks on every platform it names. React comes first, others on demand.

### 4. When a collection is complete

An app can be built with it alone. That takes the common components: buttons, fields, selection, overlays, navigation and feedback. Until then its page says what is missing.

### 5. One folder per component

Source, styles, examples, tests, description and pictures of a component are in one folder. The registry entry and the page on the documentation site are generated from it. Adding a component today means editing several files in two repositories, which does not work for thousands. The layout gets its own note.

### 6. Installing

- The look is copied into the app as source, so it can be changed.
- Shared behavior comes from npm, so it can be updated. A component that needs only the platform, such as a native range input, has no Monok dependency.
- The CLI has to read a hosted registry.

### 7. Manifest fields to add

`collection` (optional id), `category` (what it is for) and `origin` (kind, source URL, license). Nothing is published yet, so names and fields can still change without a migration.

### 8. Order of work

1. Take [Nocturne](../../../../design-packs/nocturne/SPEC.md) through the whole path, ending inside an app that uses another library.
2. Build the market page in the documentation site: search, filters by purpose, collection and platform, and a picture and live preview of each component.
3. Clean up the registry. Remove helper functions and duplicates, and drop styles from names. Every removal is listed with its reason and confirmed first.
4. Move to one folder per component.
5. Complete Nocturne. Then do the same for a collection that looks nothing like it, to test that this structure is general.
6. Publish to npm and let the CLI install from a hosted registry.

## Alternatives considered

- **Make Nocturne a preset of Sculpted Solid.** Rejected: a preset can change only existing tokens. It cannot add light, a halftone or new parts.
- **Collect only what Ant Design and Element lack.** Rejected: it confuses style with function. People who choose a style need its buttons and fields too, and would have to mix two looks in one app.
- **List every style as a component.** Rejected: search results would fill with copies of the same button.
- **Only link to components elsewhere.** Rejected: quality, API and installation would still differ from one to the next, which is the problem to solve.
- **Accept several components for the same job.** Rejected: the choice would move from libraries to our own list.

## Acceptance criteria

- One Nocturne component runs in an Ant Design app. Ant Design's own components look the same before and after.
- A visitor can find a component by purpose without knowing the name of a collection.
- A component with several styles appears once, and each style can be seen.
- Every listed component shows its origin, license and supported platforms.
- `monok add` installs a listed component into an app outside this repository.
- A second collection is added without a change to `core`, `dom` or `tokens`.

## Risks

- **Completing a collection is a lot of work.** Each one needs its own version of the common components. Finish one before starting the next.
- **Copied source does not receive fixes.** `monok diff` shows local edits, but there is no `update` command yet.
- **One person curates.** The list grows slowly. That is intended.
