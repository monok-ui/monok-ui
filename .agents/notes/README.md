# Agent Notes

An **Agent Note** records a durable architectural proposal, shipped decision, or rejected path for Monok UI — capturing the *why* and *what we gave up* so future human and AI sessions never lose context or re-litigate settled decisions.

## Layout & Lifecycle

Encode both lifecycle and class in the path: `{lifecycle}/{class}/yyyy-mm-dd-topic-title.md`.

- **`proposed/`** — Active design proposals and remediation plans reviewed before implementation.
- **`implemented/`** — Shipped decisions rewritten in present tense (`## Decision`, `## Consequences`) and kept current with code paths.
- **`rejected/`** — Declined proposals kept frozen as long as their rationale prevents repeating a tempting mistake.
- **`archived/`** — Sealed historical records; never treated as current authority.

Classes: `architecture`, `feature`, `bug-fix`, `simplification`, `process`, `testing`.

Do not add a central `INDEX.md`: the folder hierarchy is the live inventory.

## File Format

Every note begins with:

```markdown
# Agent Note: <title>

Status: proposed | implemented | rejected | archived — <one-line reason>
```

Required sections:
- **`proposed/`**: `## Problem`, `## Proposal`, `## Alternatives considered`, `## Acceptance criteria`, `## Risks`
- **`implemented/`**: `## Problem`, `## Decision`, `## Alternatives considered`, `## Consequences`
- **`rejected/`**: `## Problem`, `## Proposal`, `## Alternatives considered`

`## Alternatives considered` is mandatory on every note.
