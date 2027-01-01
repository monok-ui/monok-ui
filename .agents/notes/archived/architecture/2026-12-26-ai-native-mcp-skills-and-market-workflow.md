# Agent Note: Lightweight Git-Driven Marketplace, MIT License, Scope Boundaries & AI-Native MCP/Skills

Status: archived — the MIT license, the MCP server, the skills and the scope limits are in place. [Independent styles and feature components](../../implemented/architecture/2027-01-02-independent-styles-and-feature-components.md) replaced the rest

## Problem

An open component marketplace needs:
1. A frictionless way for users to request new components and for contributors to submit implementations without burdening a solo maintainer with backend servers, auth, or database operations;
2. Clear licensing and scope boundaries so effort is concentrated on high-craft UI instead of sprawling into bottomless domains like charting engines or WYSIWYG rich-text editors;
3. First-class AI-coding integration so modern developers using Claude Code, Codex, Cursor, or Antigravity can reliably discover verified Monok components or scaffold new Monok-compliant components without hallucinating APIs or breaking platform contracts.

## Proposal

### 1. Lightweight Independent Marketplace Website + GitHub Workflow
- Host the Marketplace Website as an **independent lightweight static/edge project** (Astro / Cloudflare Pages or Vercel — zero managed database or custom auth).
- **User Component Requests → GitHub**: "Request a Component / Design Language / Platform" forms on the website open pre-filled GitHub Issue / Discussion templates (`request/component`, `request/design-pack`, `request/platform`) so voting, triage, and claiming happen transparently on GitHub.
- **Registry Index & Verification**: Build-time static JSON (`registry-index.json`, per-item manifests, independent `verification/*.json`, and `llms.txt`) published via GitHub Actions to CDN.

### 2. 100% MIT Open Source
- All Monok core packages, official Design Packs, CLI, MCP server, Agent Skills, and official Registry entries use the **MIT License**.
- Defer private/paid registry authentication completely—keeps CLI, Manifest schema, and security model dramatically simpler and purely open-source.

### 3. First-Class AI Ecosystem (`@monok-ui/mcp` + Official Agent Skills)
- **`@monok-ui/mcp` (MCP Server)** exposing read-only discovery & planning tools over the Monok Registry:
  - `search_components({ query, framework, platform, design, verifiedOnly })`
  - `get_component_manifest({ id, version })`
  - `plan_install({ id, projectTarget, capabilities })` — returns files, npm deps, native rebuild impact, and fallbacks
  - `validate_manifest({ manifest })` — validates third-party or newly authored component manifests against `@monok-ui/registry-schema`
- **Official Distributable Agent Skills** (`skills/`):
  - `monok-use`: Teaches external AI coding agents how to query `@monok-ui/mcp`, choose verified platform-appropriate implementations, respect fallback semantics, and run `monok add`.
  - `monok-author`: Teaches AI coding agents (and human contributors) how to build a brand-new Monok component or Design Pack from scratch—wiring `@monok-ui/core` behavior contracts, 3-tier scoped tokens, WCAG AA contrast checks, `monok.manifest.json`, and conformance tests.
- **Manifest `ai` Metadata Block**: Require structured AI guidance in every `monok.manifest.json`:
  ```json
  "ai": {
    "summary": "Sculpted solid action button with async pending/complete feedback.",
    "useWhen": ["Primary form submission", "Async payment or save actions"],
    "avoidWhen": ["In-page navigation links without router integration"],
    "composition": ["Pair with @monok/solid-dialog footer"]
  }
  ```

### 4. Explicit Product Scope Boundary
- **Out of Scope**:
  - **Charts & Data Visualization** (line/bar/candlestick/canvas/Skia charting engines)
  - **Rich Text / WYSIWYG Editors** (ProseMirror/Tiptap/Lexical-class editors)
  - Monok layout/overlay containers (`Card`, `Dialog`, `Sheet`) remain cleanly composable hosts for users' preferred third-party chart or editor libraries.
- **In Scope**:
  - Core UI primitives (Layout, Display, Forms, Navigation, Overlays, Feedback)
  - **AI / Agent UI** (streaming message cards, reasoning/thinking collapsible, tool-call status cards, prompt composer, model switcher, citation badges)
  - **Consumer Mobile** (boarding/ticket cards, animated balance cards, `LivePill`, floating capsule tab bars, swipeable rows, OTP inputs, pull-to-refresh)
  - **Productivity & Desktop SaaS** (`CommandPalette ⌘K`, `Kbd`, settings list groups, file dropzones, notification decks, steppers)
  - **Creative Interactive** (editorial roll-up triggers, spotlight surfaces, rolling numbers, elastic controls)

## Alternatives considered

### Full-stack marketplace backend (DB + user accounts + paid private registries)
Rejected for initial phases because maintaining user auth, moderation databases, billing, and private token registries consumes engineering capacity better spent on component craft, native bridges, and Registry protocol stability.

### Including Charts & Rich-Text Editors in scope
Rejected because data visualization and rich-text editing are full standalone engineering domains with massive canvas/IME/selection complexity that would derail component marketplace velocity.

### Documentation-only AI support (`llms.txt` without MCP or Authoring Skills)
`llms.txt` alone helps basic lookups but cannot filter sparse `(component × design × framework × platform × maturity)` matrices reliably or enforce conformance rules when an AI authors a new marketplace component. Pairing `llms.txt` + `@monok-ui/mcp` + `monok-author` Skill covers both consumption and creation.

## Acceptance criteria

- `monok.manifest.json` schema validates the `ai` metadata block and enforces MIT license declaration.
- `@monok-ui/mcp` resolves sparse target queries accurately against static `registry-index.json` without needing a custom backend server.
- `monok-author` Skill enables an AI agent to scaffold a valid third-party component (`FlightCard`) that passes `monok validate` and conformance tests with zero edits to `@monok-ui/core`.
- GitHub Issue templates capture structured component/design/platform requests directly from the independent marketplace website.

## Risks

- **AI-authored submission flood**: Making it easy for AI agents to author marketplace components increases PR volume; mitigated by mandatory automated verification gates (`Verified`) plus strict human curation (`Curated`) before surfacing in main marketplace recommendations.
