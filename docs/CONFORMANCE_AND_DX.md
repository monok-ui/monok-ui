# Conformance & Developer Experience

Shared runtime and accessibility contracts enforced across `@monok-ui/core`, `@monok-ui/dom`, `@monok-ui/adapters`, `styles/*`, and `components/*`.

## Core contracts

- **Pure reducer ordering**: compute next state, commit, notify subscribers, then run external callbacks and async effects.
- **Controlled props**: derive effective controlled values during render; use explicit `replaceProps` vs. `patchProps` so omitted props clear cleanly.
- **Async & timer safety**: guard async callbacks with monotonic `opSeq` counters and named cancellable timers.
- **Interruptible Presence**: model `open`, `present`, `phase` (`closed | entering | open | exiting`), and `transitionId`.
- **IME safety**: guard `Enter`/`Escape` keyboard handlers with `isImeComposing(event)`.
- **SSR safety**: zero top-level `window`/`document` reads, deterministic IDs, and `'use client'` on React client modules.
- **RTL & width responsiveness**: use logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`) and adapt layouts to container/window width.

## Local checks

```sh
pnpm run build
pnpm run typecheck
pnpm test
pnpm run verify
```

Browser acceptance tests (`pnpm run test:browser`), install trial (`pnpm --filter @monok-ui/conformance run test:install`), and current skipped checks are tracked in [KNOWN_ISSUES.md](./KNOWN_ISSUES.md).

See [TESTING_AND_QUALITY_GATES.md](./TESTING_AND_QUALITY_GATES.md) for the mechanical gates run by `pnpm run verify`, and [defensive-patterns/README.md](./defensive-patterns/README.md) for state-machine and overlay pitfalls.
