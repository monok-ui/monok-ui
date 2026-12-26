# OSS Benchmark — Wave 63: Duration Badges & CWE-601 Safe Redirect Paths

- **Date:** 2026-12-26

## 1. Patterns Benchmarked

1. **Duration Badge (Vercel Geist, GitHub Primer, Mantine)**:
   - Compact monospace / `tabular-nums` output (`1h 1m`, `420ms`, `2m 15s`) prevents layout jitter in live CI/build rows.
   - Configurable `maxUnits` (default `2`) and `compact` (`1h 2m` vs `1 hr 2 min`), paired with an exact millisecond `title` / `aria-label` for screen readers.
2. **Open-Redirect Prevention (CWE-601)**:
   - Reject protocol-relative (`//evil.com`), backslash-normalized (`/\evil.com`), ASCII control-character smuggling (`/\t/evil.com`), and any target that resolves outside a dummy internal origin via `new URL(raw, 'https://monok.invalid')`.
   - Always accept an explicit safe fallback path (`'/'` default) instead of throwing or silently dropping navigation.

## 2. Applied in Wave 63

- **`@monok-ui/core` (`124 → 126`)**: `./duration-format`, `./safe-redirect`.
- **`wave63` adapters + `Sculpted Solid` 53 CSS**: `DurationBadge` & `SafeRedirectLink` across React, Vue (**`vue/web: 150` milestone!**), and Angular (**`90` standalone milestone!**).
- **`@community/ci-build-row` (#34)**: Zero-blur CI workflow status & duration row template (SHA-256 verified).
