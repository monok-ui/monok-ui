# `@monok-ui/tokens`

Single-source token compiler and WCAG 2.1 contrast utilities.

- **Version**: `0.2.0`
- **License**: MIT
- **Side effects**: `false`
- **Dependencies**: None

## Entrypoints

| Subpath | Source | Purpose |
| --- | --- | --- |
| `.` | `src/index.ts` | Re-exports `./compiler` and `./contrast`. |
| `./compiler` | `src/compiler.ts` | Environment and style token compilation helpers. |
| `./contrast` | `src/contrast.ts` | WCAG 2.1 relative luminance and contrast ratio helpers. |

## Scripts

```sh
pnpm --filter @monok-ui/tokens run build
pnpm --filter @monok-ui/tokens run typecheck
```
