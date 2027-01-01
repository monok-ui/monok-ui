# Community Submission Guide

> **Notice (2027-01-02):** This guide describes the **existing** registry and Design Pack model (`registry/sources/` no longer exists for UI components). New works follow [independent styles and feature components](../.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md). A new submission guide will be written after step 3 of that note (once GlowTile proves the package layout).

This guide walks contributors end-to-end through authoring, validating, hashing, and submitting an **MIT-licensed** community artifact to the Monok UI marketplace without modifying `@monok-ui/core`.

## 1. Core Contribution Principles

- **Strict MIT license**: Marketplace validation runs in strict mode (`strictLicense: true`) and rejects any manifest whose `license` is not `"MIT"`.
- **Zero core coupling**: Community components compose semantic tokens and host DOM/framework primitives directly without altering `@monok-ui/core`.
- **Declarative, zero-script supply chain**: Monok CLI never executes third-party install scripts. Any lifecycle/script field is rejected by [`@monok-ui/registry-schema`](../packages/registry-schema/src/validators.ts).
- **Verified integrity**: Every copied source file carries a lowercase 64-character hexadecimal `sha256` digest verified both at install time and in CI by Gate 6.
- **Accessible & RTL-ready**: Web styles use logical CSS properties (`inline`/`block`/`start`/`end`), support `@media (forced-colors: active)`, and respect `prefers-reduced-motion`.

## 2. Directory Layout

Place new community artifacts under `registry/`:

```text
registry/
  manifests/
    <slug>.manifest.json
  sources/
    <slug>/
      react-web/
        MyComponent.tsx
        my-component.css
      vue-web/
        MyComponent.vue
      rn-ios/
        MyComponent.tsx
```

All `source` and `target` paths inside a manifest must pass `isSafeRelativePath()` in [`packages/registry-schema/src/validators.ts`](../packages/registry-schema/src/validators.ts):

- No leading `/`, `\`, or drive-letter prefixes (e.g., `C:\`).
- No `..` traversal segments, empty segments (`//`), or NUL bytes.
- `source` resolves relative to `registry/` (or repository root as fallback in Gate 6); `target` resolves relative to the consuming project root.

## 3. Manifest Schema (`schemaVersion: "1"`)

Every manifest in `registry/manifests/*.manifest.json` conforms to `MonokManifest` in [`packages/registry-schema/src/types.ts`](../packages/registry-schema/src/types.ts):

| Field | Required | Rules |
| :--- | :---: | :--- |
| `schemaVersion` | Yes | Must be `"1"`. |
| `id` | Yes | Scoped lowercase ID matching `^@[a-z0-9][a-z0-9-]*/[a-z0-9][a-z0-9-]*$` (e.g., `@community/my-card`). |
| `name` | Yes | Human-readable non-empty display name. |
| `version` | Yes | Valid SemVer string (e.g., `"0.1.0"`). |
| `kind` | Yes | One of `"component"`, `"design-pack"`, `"behavior-contract"`, `"native-service"`. |
| `license` | Yes | Strictly `"MIT"`. |
| `author` | Yes | Non-empty author or organization string. |
| `repository` | No | Source repository URL or identifier. |
| `designPack` | No | Open design-pack identifier (e.g., `"@monok/sculpted-solid"`). |
| `behaviorContract` | No | `{ "id": "@monok/<name>", "version": "1.0.0" }`. |
| `ai` | Yes | `{ "summary": string, "useWhen": string[], "avoidWhen": string[], "composition"?: string[] }`. `useWhen` and `avoidWhen` must each contain at least one entry. |
| `implementations` | Yes | Non-empty array (for `kind: "component"`) with unique `id` values. |

### Implementation Entry Fields

Each object in `implementations[]` declares:

- `id`: unique label within the manifest (e.g., `"react-web"`, `"vue-web"`, `"rn-ios"`).
- `target`: `{ framework, platform, renderer? }` where:
  - `framework`: `react` | `vue` | `angular` | `uni-app` | `react-native` | `wc` | `swift` | `kotlin` | `css`
  - `platform`: `web` | `h5` | `mp-weixin-webview` | `mp-weixin-skyline` | `mp-alipay` | `app-vue-ios` | `app-vue-android` | `ios` | `android`
- `distribution`: `"source"` | `"package"` | `"uni-module"`.
  - `"source"` and `"uni-module"` require a non-empty `files[]` array (`{ source, target, sha256? }`).
  - `"package"` requires `package: { name, version, subpath? }`.
- `maturity`: `"experimental"` | `"preview"` | `"stable"` | `"deprecated"`.
  - `"preview"` means the component passed the acceptance suite in `packages/conformance` on that platform, enforced by `verify-registry-exports` using the `ACCEPTED` list in `scripts/verify-registry-exports.ts`. Use `"experimental"` for all other targets.
- `dependencies` / `peerDependencies`: string-to-string version maps. When referencing workspace packages, version ranges must cover the versions in this repository (enforced by `verify-registry-exports`).
- `nativeCapabilities`: `{ required?, optional?, requiresNativeRebuild?, fallback? }`.
- `features`: descriptive string tags (e.g., `["rtl-logical-css", "forced-colors-hcm", "zero-core-coupling"]`).

### Zero `installScript` Policy

Manifest validation rejects forbidden supply-chain keys at both the manifest root and inside any `implementations[]` object:

- `installScript`
- `postinstall` / `postInstall`
- `preinstall` / `preInstall`
- `install`
- `scripts`
- `exec`
- `shell`

Do not include any of these fields anywhere in a manifest.

## 4. Generating & Verifying SHA-256 Digests (Gate 6)

Compute the exact lowercase SHA-256 digest for each file listed in `implementations[].files[]`.

**PowerShell 5.1:**

```powershell
(Get-FileHash -Algorithm SHA256 registry/sources/my-card/react-web/MyCard.tsx).Hash.ToLowerInvariant()
```

**Node.js (cross-platform):**

```powershell
node -e "const fs=require('node:fs'),c=require('node:crypto'); console.log(c.createHash('sha256').update(fs.readFileSync(process.argv[1])).digest('hex'))" registry/sources/my-card/react-web/MyCard.tsx
```

Record the 64-character lowercase hex output in `files[].sha256`. Then run Gate 6 via [`scripts/verify-manifest-hashes.ts`](../scripts/verify-manifest-hashes.ts):

```powershell
pnpm exec tsx scripts/verify-manifest-hashes.ts
```

Gate 6 checks every `files[].source` across `registry/manifests/*.json` to ensure:

1. The source file resolves on disk (inside `registry/` or the repo root).
2. The computed SHA-256 hash matches `entry.sha256` byte-for-byte (LF vs CRLF differences will fail the digest check).

## 5. CLI Validation & Registry Stats

Use the Monok CLI (defined in [`packages/cli/src/bin.ts`](../packages/cli/src/bin.ts)) to validate your manifest and inspect marketplace totals:

```powershell
# Validate a manifest against @monok-ui/registry-schema (strict MIT + zero install scripts)
pnpm --filter @monok-ui/cli exec tsx src/bin.ts validate registry/manifests/my-card.manifest.json

# Print aggregated marketplace counts by kind, design pack, target, and maturity
pnpm --filter @monok-ui/cli exec tsx src/bin.ts stats
pnpm --filter @monok-ui/cli exec tsx src/bin.ts stats --json

# Dry-run an install plan without writing files (--framework and --platform are optional)
pnpm --filter @monok-ui/cli exec tsx src/bin.ts add @community/my-card --dry-run
```

If you add a new manifest with `distribution: "package"`, also run [`scripts/verify-registry-exports.ts`](../scripts/verify-registry-exports.ts), which checks exports, built artifacts, version ranges against this repository, and the `ACCEPTED` maturity list. To regenerate the registry index (when permitted for full PRs), run [`scripts/build-registry-index.ts`](../scripts/build-registry-index.ts). No package is published on npm yet; outside this repository, `monok` and `monok-mcp` read the registry copy shipped inside `@monok-ui/registry-schema`.

## 6. Example to Follow

Start with [`waveform.manifest.json`](../registry/manifests/waveform.manifest.json), its React implementation ([`packages/react/src/waveform.tsx`](../packages/react/src/waveform.tsx)), and its styles across Design Packs ([`design-packs/sculpted-solid/src/styles/media.css`](../design-packs/sculpted-solid/src/styles/media.css), [`design-packs/liquid-glass/src/styles/media.css`](../design-packs/liquid-glass/src/styles/media.css), [`design-packs/nocturne/src/styles/media.css`](../design-packs/nocturne/src/styles/media.css)):

- Distributed as a package (`distribution: "package"`) using `data-scope`/`data-part`—never copied as raw source into consumer apps.
- Styled independently by each Design Pack (`--mk-<design>-*`), with zero style leakage across packs.
- Works with keyboard, touch, screen readers, reduced motion, and forced colors.
- `useWhen` and `avoidWhen` say plainly when it fits and when it does not.

See the architecture decision in [Unified Market, Package-Only UI Distribution, and Design Style Switching](../.agents/notes/implemented/architecture/2027-01-01-unified-market-package-distribution-and-style-switching.md).

## 7. Pull Request Checklist

Before opening a PR for a community contribution:

- [ ] `license` is strictly `"MIT"` and all source files are original MIT-compatible code.
- [ ] Manifest passes `monok validate <manifestPath>` with zero errors.
- [ ] Manifest contains zero forbidden supply-chain keys (`installScript`, `postinstall`, `preinstall`, `install`, `scripts`, `exec`, `shell`).
- [ ] Every `source` and `target` path is a clean relative path passing `isSafeRelativePath()`.
- [ ] Every `files[].sha256` matches exact file bytes and passes `pnpm exec tsx scripts/verify-manifest-hashes.ts` (Gate 6).
- [ ] `maturity` is `"experimental"` unless the target passed the acceptance suite in `packages/conformance` and is listed in `ACCEPTED` in `scripts/verify-registry-exports.ts`.
- [ ] `monok stats` reports the new artifact, target implementations, and updated `communityTemplates` count.
- [ ] Web stylesheets use logical CSS properties (no physical `margin/padding/border-left/right`) and include `@media (forced-colors: active)` system-color fallbacks.
- [ ] Any optical (`backdrop-filter`) surface includes `@supports not (backdrop-filter: blur(1px))`, `@media (prefers-reduced-transparency: reduce)`, and forced-colors blur disable rules (see [Design Pack Authoring](./DESIGN_PACK_AUTHORING.md)).
- [ ] If the artifact introduces a new Design Pack or modifies `tokens.json`, `pnpm exec tsx scripts/verify-token-contrast.ts` passes (`>= 4.5:1` WCAG AA).
- [ ] `pnpm run verify` and `pnpm test` pass cleanly (see [Testing & Quality Gates](./TESTING_AND_QUALITY_GATES.md)).

## Related Documentation

- [Design Pack Authoring](./DESIGN_PACK_AUTHORING.md)
- [Testing & Quality Gates](./TESTING_AND_QUALITY_GATES.md)
- [ADR-001 Styling Architecture](./ADR-001-STYLING.md)
