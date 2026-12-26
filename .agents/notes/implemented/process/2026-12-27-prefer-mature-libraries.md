# Agent Note: Prefer Mature Libraries over Hand-Written Code

Status: implemented — the rule is in `AGENTS.md`; existing code is replaced case by case

## Problem

No published package declares a third-party runtime dependency, apart from the frameworks as peers. Nobody decided this. No rule covered dependencies, so agents saw none and kept writing their own.

The cost showed up in the overlays. Positioning, focus handling and dismissal are hand-written in `packages/dom`. Select was clipped inside scroll containers and ignored outside presses, and focus was lost in Safari. Mature overlay libraries already handle these cases.

## Decision

Look for an existing solution in this order: code in this repository, platform APIs, a mature library. Write your own only when it takes a few lines, when no library fits, or when it is what makes Monok distinct. Design Packs are always our own.

A library qualifies when:

- it is actively maintained and widely used
- its license is compatible with MIT
- it supports the platforms and versions of the package that uses it, and runs without a DOM if that package is `core`
- it replaces code and tests we would otherwise own, without a large wrapper around it

Check these online, not from memory. The pull request names the library and the reason for it, or the libraries that were checked and why none fit.

React Native may use native libraries for gestures, animation and sheets. The UI must still match the other platforms.

The approach and the "replaces code we own" test come from the [dependency policy of DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness/blob/a27af8b2726eccfcbdbffc1c79b5100248bb81bc/.agents/notes/implemented/process/2026-07-26-dependencies-over-hand-rolling.md).

## Alternatives considered

- **Keep writing everything ourselves.** Rejected: we would have to find and fix every edge case that a mature library has already fixed.
- **Ask for approval before adding any dependency.** Rejected: agents would write their own code to avoid asking.
- **Replace all hand-written code now.** Rejected: that code passes the acceptance suite, so each replacement has to show that it is better.

## Consequences

- Packages will gain runtime dependencies, which need updates and license checks.
- Positioning is the first candidate to evaluate, with Floating UI. React Native also uses `computeFloatingPosition` from `core`, so a replacement has to work there or leave that part in place.
