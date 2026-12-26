# MUI-P-383 — Core `separator` & `csp-policy` (147 -> 149 subpaths)

- **Type:** fr
- **Status:** closed
- **Owner:** parent
- **Commit:** pending-commit

## Summary
Add zero-DOM ES2022 WAI-ARIA `Separator` props helper (`decorative` -> `role="none"`, never emitting `aria-orientation` on `role="none"`) and W3C CSP Level 3 directive parser/auditor (`parseCspPolicy`, `auditCspPolicy`) to `@monok-ui/core`.
