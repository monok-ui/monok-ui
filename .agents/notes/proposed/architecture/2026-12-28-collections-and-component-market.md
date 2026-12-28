# Agent Note: Collections, and a Market for What Other Libraries Lack

Status: proposed

Builds on the [marketplace proposal](./2026-12-26-open-component-marketplace-and-registry.md). It changes what we collect and how it is grouped. The registry, CLI and lockfile stay as described there.

## Problem

The goal is one place to take finished components from, so that starting a project no longer means comparing libraries. Three things stand in the way:

- **We repeat what exists.** Many of the 62 components on the documentation site are basic controls. Ant Design and Element already have good ones.
- **There is no word for a set that has its own parts.** A theme changes colors. A Design Pack restyles shared components, which suggests that it has to cover all of them. Nocturne is neither: its value is in parts that other libraries do not have.
- **The registry is large and unproven.** On 2026-12-28 it held 262 manifests with 733 implementations: 505 `experimental`, 228 `preview`, none `stable`. Nothing is on npm, and the CLI reads only a local registry folder.

## Proposal

### 1. Position

Monok complements a general library. Basic controls come from Ant Design, Element or similar. Monok has what they lack, and each part works inside an app that uses them.

### 2. Terms

| Term | Meaning | Example |
| --- | --- | --- |
| **Collection** | Components that share a look and a way of behaving. It may have parts nobody else has, and need not cover the basic controls | Nocturne |
| **Component** | One part that can be installed alone. It belongs to one collection or to none | A waveform slider |
| **Base** | Shared behavior, keyboard support and accessibility | `core`, `dom` |

A collection that needs tokens and shared styles ships them as a Design Pack. Presets and light or dark mode are settings inside a collection.

### 3. What gets in

A component is listed when all of these hold:

1. Ant Design and Element do not have it, or ours differs in a way that can be named in one sentence.
2. No listed component solves the same need. If a better one arrives, it replaces the old one.
3. Its origin and license are recorded: written here, a wrapper around a named library, or adapted from named MIT-compatible code with its notice. A look seen elsewhere may inspire a component. Its artwork, names and code are not copied.
4. It installs alone and changes nothing outside itself.
5. It passes its acceptance checks on every platform it names. React comes first, others on demand.

Everything else stays in the repository and is hidden from the market by default. Nothing is deleted.

### 4. Existing basic controls

The basic controls on the documentation site are kept and maintained. They get no new members and are not what the market leads with.

### 5. Installing

- The look is copied into the app as source, so it can be changed.
- Shared behavior comes from npm, so it can be updated. A component that needs only the platform, such as a native range input, has no Monok dependency.
- The CLI has to read a hosted registry.

### 6. Manifest fields to add

`collection` (optional id), `category` (what it is for) and `origin` (kind, source URL, license). The schema is public, so the exact shape is agreed before it changes.

### 7. Order of work

1. Take [Nocturne](../../../../design-packs/nocturne/SPEC.md) through the whole path, ending inside an Ant Design app.
2. Build the market page in the documentation site: filter by purpose, collection and platform, with a live preview and code for each component.
3. Publish to npm and let the CLI install from a hosted registry.
4. Build a second collection that looks nothing like Nocturne, to test that this structure is general. Only then collect in volume.

## Alternatives considered

- **Make Nocturne a preset of Sculpted Solid.** Rejected: a preset can change only existing tokens. It cannot add light, a halftone or new parts.
- **Make Nocturne a full Design Pack that restyles every component.** Rejected: most of the work would go into controls that other libraries already have.
- **Cover everything, basic controls included.** Rejected: it competes with mature libraries where they are strongest.
- **Only link to components elsewhere.** Rejected: quality, API and installation would still differ from one to the next, which is the problem to solve.
- **Accept several components for the same need.** Rejected: the choice would move from libraries to our own list.

## Acceptance criteria

- One Nocturne component runs in an Ant Design app. Ant Design's own components look the same before and after.
- A visitor can find a component by purpose without knowing the name of a collection.
- Every listed component shows its origin, license and supported platforms.
- `monok add` installs a listed component into an app outside this repository.
- A second collection is added without a change to `core`, `dom` or `tokens`.

## Risks

- **"They do not have it" goes out of date.** Check it again when a component changes its major version.
- **Copied source does not receive fixes.** `monok diff` shows local edits, but there is no `update` command yet.
- **One person curates.** The list grows slowly. That is intended.
- **Scope text elsewhere disagrees.** `AGENTS.md` and `docs/COMPONENT_CATALOG.md` still list basic controls as a goal. Update them when this is accepted, and after pull request 11, which rewrites `AGENTS.md`.
