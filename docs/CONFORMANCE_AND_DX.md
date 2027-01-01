# Monok UI — Registry Protocol, AI Ecosystem, Conformance & Packaging

> Operational contracts keeping an open, MIT-licensed component marketplace trustworthy, upgradeable, and AI-native. This page describes the **current** registry and tooling; the accepted target model (one manifest per work, style-free component names, package-manager installs) is in [independent styles and feature components](../.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md).

---

## 1. Registry Manifest, Lockfile & CLI (`@monok-ui/cli`)

- **`monok.manifest.json`** (declarative, zero executable install scripts):
  - Identity: `schemaVersion`, `id` (`@scope/name`), `version`, `kind` (`component | design-pack | behavior-contract | native-service`), `license: "MIT"`, `repository`
  - Semantics: `component`, optional `contract: { id, version }`, optional `design: { id, version }`
  - AI metadata: `ai: { summary, useWhen[], avoidWhen[], composition[], keywords[] }`
  - Concrete `implementations[]`: each declares `id`, `target: { framework, platform, renderer }`, `distribution: { type: 'source' | 'package' | 'uni-module', entry, files }`, `dependencies`, `nativeCapabilities: { required[], optional[] }`, `fallback`, `features[]`, `maturity`
  - `maturity`: `"preview"` means the component passed the acceptance suite in `packages/conformance` on that platform (enforced by `verify-registry-exports` via the `ACCEPTED` list). Everything else is `"experimental"`.
- **Project Tracking (`monok.json` + `monok.lock`)**:
  - Records installed item `version`, `implementationId`, `contractVersion`, `distribution`, `integrity`, and per-file `sha256` digests (for copied files) so `monok status` and `monok diff` detect local edits. Both package installs and copied source files are recorded in `monok.lock`.
- **CLI Commands**: `monok init`, `monok doctor`, `monok list`, `monok search`, `monok validate`, `monok inspect`, `monok add`, `monok status`, `monok diff`, `monok stats`, `monok help`.
- **Installing with `monok add <name>`**:
  - Accepts a full id or short name (`select` finds `@monok/solid-select`). `--framework` and `--platform` are optional: framework comes from `monok.json` or `package.json` dependencies, and platform defaults to the first supported one.
  - Before writing, outputs the install plan (files, package import, deps, peer deps, native rebuild flag, required/optional native capabilities, fallback target, MIT license, and zero install scripts).
  - For package components, installs via the app's package manager (`npm`, `pnpm`, `yarn`, or `bun`) with install scripts turned off and prints the import. For source or `uni-module` components, copies files after a SHA-256 check.
  - `--dry-run` changes nothing and shows the command. `--no-install` leaves packages to the user and prints the command. `--yes` overwrites edited files; without it, `add` stops when an edited file is in the way. `add` also stops when the app's own dependencies are not installed yet, and writes nothing when the install fails.
  - The registry ships inside `@monok-ui/registry-schema`. The CLI checks `--registry`, `./registry`, `../../registry`, then the shipped copy.

---

## 2. Independent Verification & Marketplace Trust Model

Never allow authors to self-assert verified status inside `monok.manifest.json`. Store independent `VerificationRecord` artifacts in the marketplace index bound to `(artifactId, version, integrityHash, target, environment)`:

- **`Community`**: Valid manifest, MIT license, traceable repo & immutable release hash.
- **`Verified`**: Automated CI passed for declared targets (build, behavior contract tests, keyboard/ARIA checks, WCAG AA contrast >= 4.5:1 for interactive labels, bundle budget).
- **`Curated`**: Passed human visual craft & motion continuity review.
- **`Official`**: Maintained by the Monok core team.

---

## 3. AI-Native Ecosystem (`@monok-ui/mcp` + Official Skills)

1. **`@monok-ui/mcp` Server**: Reads static `registry/index.json` + verification records (zero backend server required) and exposes `search_components`, `get_component_manifest`, `plan_install`, `validate_manifest`, and `compare_design_packs`. It looks in `--registry`, then `MONOK_REGISTRY_DIR`, then the repository's `registry` folder, then the copy shipped inside `@monok-ui/registry-schema`.
2. **Official Agent Skills (`skills/`)**:
   - `monok-use`: Guides external AI coding assistants to query verified Monok implementations matching the user's framework, platform, and design language.
   - `monok-author`: Guides AI agents and contributors through authoring for the existing packs and manifests (a new guide follows after step 3 of the accepted note).
3. **`llms.txt`**: Auto-generated concise marketplace index alongside static docs.

---

## 4. Packaging, Subpath Modularity & Codegen Boundaries

- **Per-Component Subpaths**: `@monok-ui/core` exposes granular subpath exports (e.g., `@monok-ui/core/dialog`). Note that `packages/styles` only exports `./monok.css`, `./mp/monok.wxss`, and `./rn` (copied from built Sculpted Solid artifacts); per-component CSS files live inside each `design-packs/*` package today.
- **Explicit `sideEffects`**: Preserve `["**/*.css", "**/*.wxss", "**/register.js", "**/register.mjs"]` (WC and MP packages are paused, with no new work) so production bundlers never drop stylesheets or WC registration.
- **Scoped Codegen**: Use scaffolding strictly for repetitive metadata (manifest schemas, prop/enum exports, subpath maps, Class 1 boilerplate, docs tables). Keep complex interactions, focus/overlay management, form bindings, gestures, and native bridges hand-authored.
- **Tooling**: `tsdown` / `tsup` for JS/TS packages (`'use client'` on React client entries), PostCSS for Web → MP WXSS, `ng-packagr` for Angular APF, Expo Modules for `rn-native`, `uni_modules` for `uni-app`. No package is published on npm yet.
- **Lightweight Marketplace Website**: Independent static/edge deployment; user component/design requests file structured **GitHub Issues**; community submissions run automated verification via **GitHub Actions PRs**.
