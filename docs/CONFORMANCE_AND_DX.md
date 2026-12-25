# Monok UI — Registry Protocol, AI Ecosystem, Conformance & Packaging

> Operational contracts keeping an open, MIT-licensed, multi-design-language component marketplace trustworthy, upgradeable, and AI-native.

---

## 1. Registry Manifest, Lockfile & CLI (`@monok-ui/cli`)

- **`monok.manifest.json`** (declarative, zero executable install scripts):
  - Identity: `schemaVersion`, `id` (`@scope/name`), `version`, `kind` (`component | design-pack | native-service`), `license: "MIT"`, `repository`
  - Semantics: `component`, optional `contract: { id, version }`, optional `design: { id, version }`
  - AI metadata: `ai: { summary, useWhen[], avoidWhen[], composition[], keywords[] }`
  - Concrete `implementations[]`: each declares `id`, `target: { framework, platform, renderer }`, `distribution: { type: 'source' | 'package' | 'uni-module', entry, files }`, `dependencies`, `nativeCapabilities: { required[], optional[] }`, `fallback`, `features[]`, `maturity`
- **Project Tracking (`monok.json` + `monok.lock`)**:
  - Records installed item `version`, `implementation`, `contractVersion`, and `originalHash` (`sha256`) per file so `monok diff` and `monok update` support safe 3-way merging without clobbering user customizations.
- **Phase 0 CLI Commands**: `monok add`, `monok inspect`, `monok diff`, `monok status`, `monok validate`.
- **Installation Plan Transparency**: Before writing files, CLI outputs exact file additions, npm deps, native module requirements, whether iOS/Android binary rebuild is required, fallback target, and MIT license confirmation.

---

## 2. Independent Verification & Marketplace Trust Model

Never allow authors to self-assert verified status inside `monok.manifest.json`. Store independent `VerificationRecord` artifacts in the marketplace index bound to `(artifactId, version, integrityHash, target, environment)`:

- **`Community`**: Valid manifest, MIT license, traceable repo & immutable release hash.
- **`Verified`**: Automated CI passed for declared targets (build, behavior contract tests, keyboard/ARIA checks, WCAG AA contrast >= 4.5:1 for interactive labels, bundle budget).
- **`Curated`**: Passed human visual craft & motion continuity review.
- **`Official`**: Maintained by the Monok core team.

---

## 3. AI-Native Ecosystem (`@monok-ui/mcp` + Official Skills)

1. **`@monok-ui/mcp` Server**: Reads static `registry-index.json` + verification records (zero backend server required) and exposes `search_components`, `get_component_manifest`, `plan_install`, and `validate_manifest`.
2. **Official Agent Skills (`skills/`)**:
   - `monok-use`: Guides external AI coding assistants to query verified Monok implementations matching the user's framework, platform, and design language.
   - `monok-author`: Guides AI agents and contributors through authoring a new marketplace component or Design Pack (core behavior hooks, 3-tier token scoping, WCAG contrast, `monok.manifest.json`, and conformance tests).
3. **`llms.txt`**: Auto-generated concise marketplace index alongside static docs.

---

## 4. Packaging, Subpath Modularity & Codegen Boundaries

- **Per-Component Subpaths**: Every core/style/adapter package exposes granular subpath exports (`@monok-ui/core/dialog`, `@monok-ui/styles/web/dialog.css`, `@monok-ui/styles/mp/dialog.wxss`).
- **Explicit `sideEffects`**: Preserve `["**/*.css", "**/*.wxss", "**/register.js", "**/register.mjs"]` so production bundlers never drop stylesheets or WC registration.
- **Scoped Codegen**: Use scaffolding strictly for repetitive metadata (manifest schemas, prop/enum exports, subpath maps, Class 1 boilerplate, docs tables). Keep complex interactions, focus/overlay management, form bindings, gestures, and native bridges hand-authored.
- **Tooling**: `tsdown` / `tsup` for JS/TS packages (`'use client'` on React client entries), PostCSS for Web → MP WXSS, `ng-packagr` for Angular APF, Expo Modules for `rn-native`, `uni_modules` for `uni-app`.
- **Lightweight Marketplace Website**: Independent static/edge deployment; user component/design requests file structured **GitHub Issues**; community submissions run automated verification via **GitHub Actions PRs**.
