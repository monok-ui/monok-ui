# Agent Note: A Static Market, MIT Only, and Metadata for AI Tools

Status: implemented

## Problem

One person maintains the Market. It needs a way to ask for components without a server to look after, a clear limit on what belongs in it, and data that lets coding agents find the right component instead of guessing its API.

## Decision

- **No server.** `registry/index.json` and `registry/llms.txt` are generated from the manifests and committed. The website is static and lives in its own repository. Requests are GitHub issues with a form.
- **MIT only.** Packages, works, CLI, MCP server and skills use the MIT license, and the registry accepts nothing else. There are no paid or private entries.
- **Metadata for AI is required.** Every component has an `ai` block with `summary`, `useWhen`, `avoidWhen` and `composition`. `@monok-ui/mcp` searches it, plans installs and compares styles. `skills/monok-use` and `skills/monok-author` teach agents to use and to make works.
- **Scope.** Everyday controls, mobile, AI and agent interfaces, productivity tools and creative motion are in. Chart engines, rich text editors, whole pages and templates are out. Containers stay open for chart and editor libraries of others.

## Alternatives considered

- **A marketplace with database, accounts and payments.** Rejected: moderation, billing and access control would take the time that components need.
- **Charts and rich text editors.** Rejected: each is a field of its own, with canvas, input method and selection problems, and good libraries exist.
- **Only `llms.txt` for AI tools.** Rejected: a text file cannot filter by style, platform and maturity, and cannot check a manifest that an agent wrote.
- **Publishing by anyone.** Rejected, see [open marketplace](../../rejected/architecture/2026-12-26-open-component-marketplace-and-registry.md).

## Consequences

- Nothing has to run for the Market to work, and every change to it is a commit.
- Agents make it cheap to send in many components. The gates catch technical faults, and the project owner judges how a work looks.
- The `ai` texts are written by hand and can go out of date. They change together with the component.
