# MUI-P-001: Benchmark OSS component libraries & establish git-tracked issue workflow

- **Type**: docs
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Before scaling Monok UI further, we need grounded primary-source research across leading Web, RN, uni-app, and AI/Agent UI libraries and a lightweight git-tracked issue system (`fr`, `bug`, `chore`, `docs`) with disjoint IDs between Parent (`MUI-P-*`) and AGY S2 Helium (`MUI-H-*`).

## Plan / Scope

- Research Base UI, Radix UI, React Aria, Ark UI/Zag.js, shadcn/ui, Vaul, Sonner, Tamagui, Gluestack, HeroUI Native, RN Reusables, Wot Design Uni, Vercel AI Elements, assistant-ui, and CopilotKit.
- Record concrete craft gaps and prioritized component backlog in `docs/research/2026-12-26-oss-component-libraries-benchmark.md`.
- Establish `.agents/issues/README.md` with templates and disjoint ID conventions.

## Verification

- `pnpm run verify` (`verify-md-links` confirms zero broken links).
