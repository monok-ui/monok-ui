# Wave 18 OSS Benchmark: GOV.UK ErrorSummary, Step-Gated Wizard & Undo/Redo History

- **Date**: 2026-12-26
- **Issue**: `MUI-P-075`
- **Referenced Projects**: GOV.UK Design System, TanStack Form, Fluent UI 9, Material 3, SwiftUI, uni-app

## Key Findings

1. **GOV.UK `ErrorSummary` & Submit Focus Management**
   - Headless form managers (`TanStack Form`) intentionally omit DOM focus recovery after failed submit.
   - Standard WCAG pattern: display an `ErrorSummary` (`role="alert"`, `tabindex="-1"`) linking directly to each invalid field ID, and shift focus to the summary or first `[aria-invalid="true"]` element on failed submission.

2. **Step-Gated Multi-Step `Wizard`**
   - Enterprise kits (`Fluent UI 9`, `SwiftUI` `@Observable`, `uni-app`) highlight the need to decouple step navigation from collected payload state, gate `NEXT` behind per-step validation, mark steps `pending` / `active` / `completed` / `error`, and shift focus when transitioning steps.

3. **Bounded Undo / Redo `History` Stack**
   - Complex configuration forms, signature pads, and productivity tools need deterministic `undo`/`redo` snapshots with capacity limits (`maxDepth`), `past`/`present`/`future` tracking, and equality guards so no-op pushes don't pollute the undo stack.

## Wave 18 Deliverables (`MUI-P-075..078`)

- `@monok-ui/core`: `wizard.ts`, `history.ts`, `error-summary.ts` (zero DOM, ES2022)
- `@monok-ui/dom`: `error-summary.ts` (`focusErrorSummary`, `focusFieldById`, `focusFirstInvalidField`)
- `@monok-ui/react`, `@monok-ui/vue`, `@monok-ui/angular`: `ErrorSummary` & `Wizard` adapters
- `design-packs/sculpted-solid`: `wave18.css` (zero blur, RTL logical CSS, `forced-colors: active`)
- Conformance suite: `packages/conformance/src/goal-w18-wizard-history-errors.test.ts`
