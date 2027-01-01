# Agent Notes

An **Agent Note** records why something was decided and what was given up. Code, tests and documents cannot say that. The way we use them follows [deepseek-harness](https://github.com/deepseek-ai/deepseek-harness), see [how changes are recorded](./implemented/process/2027-01-02-how-changes-are-recorded.md).

## When to write one

- Write or update a note in the same commit as the change, and only when the reason will matter later and nothing else explains it.
- **Update the note that already owns the decision** instead of adding a second one. Look for it first.
- Small and mechanical changes need no note. That includes the look and feel of a single component: accepted values go into the `SPEC.md` of the work.
- Never turn a note into a different decision. Write a new note, link both, and deal with the old one as described below.

## Where it goes

`{lifecycle}/{class}/yyyy-mm-dd-topic.md`. The date is the day the topic first came up and never changes. There is no index: the folders are the index.

| Folder | Content | Ends when |
| --- | --- | --- |
| `proposed/` | A plan for larger work that is not built yet | It is built (`implemented/`) or dropped (`rejected/`). Never archived |
| `implemented/` | A decision in force, in the present tense. Paths, names and facts follow the code in the same commit | It no longer guides future work (`archived/`) |
| `rejected/` | A plan that was turned down, kept as it was | Nobody would be tempted by it again. Then delete it |
| `archived/` | A decision that was once in force. Frozen: never edit it, never follow it | Stays |

Classes: `architecture` (the source we ship), `feature`, `bug-fix`, `simplification`, `process` (tools and ways of working), `testing`.

**Every new note starts a check of the old ones** on the same topic. If the new note replaces one completely, archive the old one in the same commit. If it replaces a part, keep both in force, link them, and correct the old one. If an implemented note only describes a small or mechanical change, delete it.

## Format

```markdown
# Agent Note: <title>

Status: proposed
```

The status is `proposed`, `implemented`, or `rejected — <why, in one line>`. It has no dates and no comments. An archived note keeps `Status: implemented`, gets `Archived: yyyy-mm-dd` on the next line, and may get one sentence below that names what replaced it.

| Lifecycle | Sections |
| --- | --- |
| `proposed/` | `## Problem`, `## Proposal`, `## Alternatives considered`, `## Acceptance criteria`, `## Risks` |
| `implemented/` | `## Problem`, `## Decision`, `## Alternatives considered`, `## Consequences` |
| `rejected/` | `## Problem`, `## Proposal`, `## Alternatives considered`, and whatever else it had |

- `## Problem` comes first and makes sense without the solution.
- `## Alternatives considered` is required and lists real alternatives with the reason each one lost. Do not invent any.
- When a plan is built, rewrite `## Proposal` as `## Decision` and move what is left of the criteria and risks into `## Consequences`. Plans and checklists do not stay.

`pnpm run verify` checks folders, names, status and sections.
