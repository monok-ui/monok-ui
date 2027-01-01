# AGENTS.md — Documentation

Every fact has one home. Other places link to it.

| File | Owns | Does not hold |
| --- | --- | --- |
| [AGENTS.md](../AGENTS.md) | Rules needed in every session, one to three lines each | Reasons, examples, steps |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | How the parts fit together today | Reasons, plans |
| [AUTHORING_WORKS.md](./AUTHORING_WORKS.md) | How to make a style or a feature component | The look of a single work |
| [INTEGRATION.md](./INTEGRATION.md) | How an app uses a work | How it is built |
| [NATIVE_ARCHITECTURE.md](./NATIVE_ARCHITECTURE.md) | Swift and Kotlin services, and the device checklist | |
| [TESTING.md](./TESTING.md) | Checks, gates and maturity levels | Results of single runs |
| [DEFENSIVE_PATTERNS.md](./DEFENSIVE_PATTERNS.md) | Mistakes to avoid, and design values | The story behind a mistake |
| [KNOWN_ISSUES.md](./KNOWN_ISSUES.md) | What is open, skipped or planned | What is done |
| `SPEC.md` and `README.md` of a work | Its look and behavior, and its use | Rules for all works |
| `README.md` of a package | What the package promises | Other packages |
| [Agent Notes](../.agents/notes/README.md) | Why it is this way, and what was turned down | Steps, plans that are done |
| [Skills](../.agents/skills/monok-change/SKILL.md) | Steps of work that repeats | Facts about the product |
| [CHANGELOG.md](../CHANGELOG.md) | What users of the packages notice | Internal work |
| Git history | What happened, when, and what was checked | |

`skills/` at the root is different: those skills are for people who use Monok UI.

## Writing

- **Describe the present.** No "was changed to", no "new", no status such as "done". Say what is true now.
- **Delete what is no longer true** in the commit that makes it untrue.
- **Write plainly.** Short sentences, known words, one point per bullet, one line per paragraph.
- **Do not copy lists that the code already has.** Link to the source.
- **No new file in this folder** unless none of these can own the topic. `verify-docs` knows the list and the allowed length of each file. When a file is too long, move text to its owner or shorten it. Raise the limit only when every word is needed, and say why in the commit.
