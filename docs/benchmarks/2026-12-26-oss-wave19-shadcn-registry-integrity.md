# Wave 19 OSS Benchmark: shadcn CLI v3/v4 Namespaced Registries, Diff & Supply-Chain Integrity

- **Date**: 2026-12-26
- **Issue**: `MUI-P-080`
- **Referenced Projects**: shadcn CLI v3/v4, Open Registry specs

## Key Findings

1. **Namespaced Multi-Author Registries (`@namespace/name`)**
   - Supports independent community templates alongside official packs (`@monok/*` + `@community/*` — Monok now ships 3 distinct vertical community templates: `flight-card`, `ai-status-card`, and `metric-tile`).

2. **Safe Non-Destructive Workflows (`--dry-run`, `status`, `diff`)**
   - Because copy-owned components live in user repos, CLI tooling must preview writes (`--dry-run`), detect local customization (`status` / `diff`), and never blindly overwrite modified files.

3. **Supply-Chain Hash Verification**
   - Monok UI enforces zero `installScript`, MIT-only licensing, strict path-traversal rejection, and **Gate 6** (`scripts/verify-manifest-hashes.ts`) checking every declared `sha256` and `files[].source` on disk.

4. **Marketplace Observability (`monok stats --json`)**
   - Exposing structured artifact breakdowns by `kind`, `designPack`, `framework/platform`, and `maturity` makes CI auditing and AI-agent discovery deterministic.
