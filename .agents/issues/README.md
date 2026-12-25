# Monok UI Issue Tracker

Git-tracked issue log for continuous autonomous and collaborative iteration across **Parent (`MUI-P-*`)** and **AGY S2 Helium (`MUI-H-*`)**, ready to sync 1:1 to GitHub Issues once a remote repository is connected.

## Naming & Disjoint Ownership

- Filename format: `.agents/issues/<ID>-<type>-<slug>.md`
- ID prefixes prevent parallel merge collisions:
  - **`MUI-P-001`..** — Parent agent issues
  - **`MUI-H-001`..** — `antigravity_antigravity_s2 / gemini-helium` issues
- Types:
  - `fr` — Feature request / new component / new capability
  - `bug` — Functional defect, a11y issue, IME glitch, or native compile error
  - `chore` — Refactoring, deduplication, registry sync, build/test tooling
  - `docs` — Research benchmarks, guides, architecture/catalog updates
- Status lifecycle: `open` → `in_progress` → `closed`

## File Template

```markdown
# MUI-X-001: <concise title>

- **Type**: fr | bug | chore | docs
- **Status**: open | in_progress | closed
- **Owner**: parent | helium
- **Created**: YYYY-MM-DD
- **Closed**: YYYY-MM-DD (when closed)
- **Commit**: <sha> (when closed)

## Problem / Motivation

...

## Plan / Scope

...

## Verification

...
```

## Commit Convention

Reference issue IDs in commit messages using `Refs: MUI-P-001` or `Closes: MUI-P-001`.
