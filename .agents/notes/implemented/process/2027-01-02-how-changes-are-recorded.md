# Agent Note: How Changes Are Recorded

Status: implemented

## Problem

The repository copied the folders of Agent Notes from [deepseek-harness](https://github.com/deepseek-ai/deepseek-harness), but not the way they are used. Notes were written after the work or not at all, and decisions in force stood next to dead ones. Besides the notes there were 606 local issue files, 51 surveys and a changelog of finished tasks. Nobody could tell which text was true.

## Decision

We work the way deepseek-harness does, reduced to what one owner and a few agents need.

- **One home per fact.** [docs/AGENTS.md](../../../../docs/AGENTS.md) says which file owns what. Everything else links there.
- **Records are part of the change.** Code, documents and the note are in one commit. Documents describe the present, and the history is in git.
- **Notes are rare.** Only lasting reasons get one. The [rules](../../README.md) say when to write, update, reject, archive and delete.
- **The commit message is the report.** It says why, what changed, what was checked and what was not. [monok-change](../../../skills/monok-change/SKILL.md) has the steps.
- **The documentation site follows the same steps.** Its repository, `monok-ui.github.io`, has an `AGENTS.md` with only what is different there. Notes and open problems of both repositories are kept here.
- **Repeated work is a skill, and a rule that a script can check is a gate.** `verify-agent-notes` checks the notes, and `verify-docs` checks the list and length of the documents.

## Alternatives considered

- **Keep only the folders and decide case by case.** Rejected: that is how the pile came about.
- **Take over everything from deepseek-harness.** Rejected for our size. We leave out the Chinese copy of every document with its checksum file, the seals on archived notes, separate folders for incidents and upgrades, and the record of how much AI took part. Incidents and upgrades can return once packages are published and someone depends on them.
- **Notes in both repositories.** Rejected: most decisions about the site follow from one about the packages, and the same reason would be written twice.
- **A pull request for every change.** Left out for now: the owner has asked for finished changes to go straight to `master`. The commit message carries the same content, so moving to pull requests changes only where it is written.

## Consequences

- A change costs a little more writing, and the next session starts from text that is true.
- The gates catch a wrong folder, a missing section and a document that grows too long. They cannot tell whether a note was needed or is right.
- Open problems are in [KNOWN_ISSUES.md](../../../../docs/KNOWN_ISSUES.md), where deepseek-harness uses issues.
