---
name: monok-change
description: Use for every change to monok-ui or its documentation site monok-ui-docs, from the first look to the push. Says what to read, which records change along with the code, which checks to run, and how to write the commit message.
---

# Making a change

## 1. Before

1. Read the documents that own the topic ([list](../../../docs/AGENTS.md)) and the notes in `implemented/` and `rejected/` about it. A rejected plan stays rejected unless the project owner reopens it.
2. Larger work with open questions starts as a note in `proposed/`. Work that is already decided does not need one.
3. Keep one topic per commit. Split what does not belong together.

## 2. Records that change along with the code

| You changed | Update |
| --- | --- |
| Something a document or note describes | That document or note, in the present tense |
| A decision, or a rule others have to follow | The [note](../../notes/README.md) that owns it, or a new one. Then check the old notes on the topic |
| The look or behavior of a work | Its `SPEC.md` and `README.md`, and the `ai` texts in `manifest.json` |
| Something an app developer notices | `CHANGELOG.md` |
| You fell into a trap that others will meet | One entry in `docs/DEFENSIVE_PATTERNS.md` |
| You left something open | One entry in `docs/KNOWN_ISSUES.md`. Remove it when it is done |

The documentation site is a repository of its own, next to this one (`../monok-ui-docs`). When a change makes one of its pages untrue, correct the page as well, or add an entry to `docs/KNOWN_ISSUES.md`.

## 3. Checks

Run the smallest set that covers the change, once. Do not repeat what passed, and do not repeat what a helper already ran.

| Change | Run |
| --- | --- |
| Documents and notes | `pnpm run verify` |
| A gate or script | `pnpm run verify` and its test |
| Packages or works | `pnpm run build`, `typecheck`, `test`, `verify` |
| A `manifest.json` | Also `pnpm run build:registry`, and commit the result |

Everything else runs in CI. What is skipped until the redesign is in [KNOWN_ISSUES.md](../../../docs/KNOWN_ISSUES.md).

A look is accepted only when the project owner has seen it. Passing tests do not replace that.

When another agent did the work, compare its report with the files before you commit.

## 4. Commit message

```text
<type>(<area>): <what it does>

<Why: the problem in one or two sentences.>

<What changed for users, developers or agents. Only what is true in this commit.>

Checked: <commands that ran, with results>.
Not checked: <what nobody tried>.
```

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`. Leave out "Not checked" only when nothing is missing. A pull request uses the same content, see the [template](../../../.github/pull_request_template.md).

## 5. After the push

Compare `git rev-parse HEAD origin/master`. Look at CI with `gh run list` and report a run that has not ended as not ended. Read a failure before you call it unrelated.
