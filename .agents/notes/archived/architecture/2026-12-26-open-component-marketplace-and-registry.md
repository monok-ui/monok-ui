# Agent Note: Open Component Marketplace & Hybrid Registry Architecture

Status: archived — replaced by [independent styles and feature components](../../implemented/architecture/2027-01-02-independent-styles-and-feature-components.md). Open publishing by third parties was dropped

## Problem

Monok UI's ultimate product goal is a **high-quality open-source component marketplace**, not a single closed UI library. Users must be able to:
1. Choose among genuinely different design languages for the same component;
2. Request or contribute brand-new components (from foundational controls to expressive domain cards like `FlightCard` or `LivePill`) and publish them to the marketplace without modifying a central monolith;
3. Adopt components safely across React, Vue, React Native, uni-app, and other platforms with transparent quality verification and upgradeability.

A closed monolithic library attempting symmetrical coverage across 72 components × 10 targets × 4 design languages (2,880+ implementations) is unmaintainable for a solo/small team and blocks external innovation.

## Proposal

Adopt a 6-layer open marketplace architecture: **Monok Core Runtime → Behavior Contracts & Design Packs → Component Implementations → Monok Registry → Monok Marketplace**.

### 1. Decoupled Domain Model
Model seven distinct entities instead of conflating them into one "component":
- **Component** (`button`, `sheet`, `flight-card`)
- **Behavior Contract** (`@monok/button@1`, optional for novel community display/domain components)
- **Design Pack** (`@monok/sculpted-solid`, `@monok/liquid-glass`, `@studio-x/swiss-industrial`)
- **Implementation** (one concrete target + design realization, e.g., `rn-ios` Liquid Glass Button)
- **Artifact** (`source` | `package` | `uni-module`)
- **Release** (immutable version + SHA-256 integrity hash)
- **Verification Record** (independent evidence stored by the marketplace, never self-asserted by authors)

Dependency direction strictly points inward: the core runtime never imports or enumerates marketplace components or design packs.

### 2. Hybrid Distribution Model
- **Versioned npm / Native Service Packages**: `@monok-ui/core` (headless primitives), `@monok-ui/dom`, `@monok-ui/mp`, headless framework hooks, unified OS native service bridges (`@monok-ui/rn-native`, `uni_modules/monok-native-services`), `@monok-ui/cli`, and `@monok-ui/registry-schema`. Centralizes bug fixes, shared single-instance managers (`OverlayManager`), and native binary deduplication.
- **Declarative Registry + CLI (`source` | `package` | `uni-module`)**: Visual implementations, Design Packs, and community components are indexed via `monok.manifest.json`.
  - Project state tracked in `monok.json` and `monok.lock` (recording exact upstream version, target, contract version, and original file SHA-256 hashes) so `monok diff` / `monok update` supports safe 3-way merging instead of destructive overwrites.
  - CLI (`monok add`, `inspect`, `diff`, `status`, `update`, `validate`) previews files, npm deps, native rebuild requirements, fallback behavior, and licenses before writing.
  - Zero arbitrary install scripts; file writes constrained to configured project directories.

### 3. Per-Implementation Manifest Modeling
Never model compatibility as disconnected `frameworks[]` / `platforms[]` / `designLanguages[]` arrays. Declare each concrete implementation explicitly with `target` (`framework`, `platform`, `renderer`), `distribution`, `dependencies`, `nativeCapabilities` (`required`, `optional`, `fallback`), `features`, and `maturity` (`experimental | preview | stable | deprecated`).

Split `uni-app` accurately into concrete targets: `uni-app/h5`, `uni-app/mp-weixin-webview`, `uni-app/mp-weixin-skyline`, `uni-app/mp-alipay`, `uni-app/app-vue-ios`, `uni-app/app-vue-android`.

### 4. Independent Quality Verification & Sparse Validation Prototype
Separate maintenance ownership (`Community` / `Official`) from quality evidence (`Verified` = automated build, contract, a11y, contrast, bundle checks on exact version hash; `Curated` = human visual & motion craft review).

Validate the marketplace architecture first with an intentionally sparse 5-component prototype + 2 native services (`Haptics`, data-driven `ActionSheet`) + 1 external community example repo (`FlightCard`):
- `Button` across Sculpted Solid (React/Vue/RN/MP), Editorial (React), and Liquid Glass (Web/RN iOS)
- `Switch`, `Sheet`, `Tabs`, and third-party `FlightCard`

## Alternatives considered

### Pure monolithic npm component library
Cannot support open community component publishing without bottlenecking on core repo PRs, forces symmetrical multi-platform maintenance across all components, and makes deep visual/structural customization painful for consumers.

### Pure copy-paste source Registry (no versioned core/native packages)
Forking complex headless state machines, focus traps, overlay managers, and Swift/Kotlin native modules into every user repo causes severe security/bug-fix drift and breaks CocoaPods/Gradle builds when multiple community components ship conflicting copies of native code.

### Closed Cartesian capability arrays in Manifest
Listing `frameworks`, `platforms`, and `designLanguages` as top-level arrays falsely implies every combination exists (e.g., implying Liquid Glass works natively on Android or WeChat MP when only iOS is implemented).

## Acceptance criteria

- Third-party authors can publish a new component (e.g., `FlightCard`) or a new Design Pack from an independent Git repository using `monok.manifest.json` without editing `@monok-ui/core` or `@monok-ui/tokens`.
- `monok add` accurately resolves target implementations, prints an explicit impact plan (files, npm deps, native rebuild flag, fallback), writes `monok.lock`, and blocks unapproved script execution.
- `monok diff` detects local user edits via SHA-256 hashes against original installed files.
- Independent `VerificationRecord` entries bind to `(artifactId, version, integrity, target, environment)`.

## Risks

- **Marketplace governance overhead**: Curating quality, reviewing native-module submissions, and handling abandoned community items requires clear triage (`Community` vs `Verified` vs `Curated`) and deprecation policies.
- **Registry fragmentation**: Without strict behavior contract versioning and shared `OverlayManager` adoption, mixing components from different authors could produce inconsistent keyboard or modal interactions.
