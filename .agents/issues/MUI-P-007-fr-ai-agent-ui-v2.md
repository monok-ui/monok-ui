# MUI-P-007: Add AI/Agent UI v2 (StreamingText, ApprovalBanner, ModelPicker, ChainOfThought)

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Benchmarking **Vercel AI Elements**, **assistant-ui**, and **CopilotKit** highlighted human-in-the-loop tool approvals, streaming cursors, grouped model switchers, and step-trace reasoning timelines as essential agentic UI building blocks.

## Plan / Scope

- Implement `StreamingText`, `ApprovalBanner`, `ModelPicker`, and `ChainOfThought` in `packages/react/src/ai-v2.tsx`.
- Cover with conformance tests in `packages/conformance/src/goal-w1-conformance.test.ts`.

## Verification

- `pnpm run build && pnpm run typecheck && pnpm test && pnpm run verify`
