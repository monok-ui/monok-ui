# Wave 59 OSS Benchmark — Strict ISO Dates, Safe Query Merge & Exponential Backoff

- **Date**: 2026-12-26
- **Issue**: `MUI-P-297`
- **Scope**: Reaching the **30/30 `MonokNativeCore` module milestone** (`MonokDateFormatService`), prototype-pollution-safe URL query helpers (`url-query`), capped retry backoff (`retry-backoff`), and the **30th `@community/*` template milestone** (`@community/billing-cycle-card`).

## References Studied

| Pattern | Open-Source / Platform References | Key Takeaway Adopted in Monok UI |
| :--- | :--- | :--- |
| **Strict ISO-8601 date validation** | `date-fns`, Temporal `PlainDate`, Java `LocalDate` | Never rely on lenient `Date` parsing that rolls `2026-02-31` to `2026-03-03`; verify exact Gregorian leap-year month lengths in pure Swift/Kotlin without Foundation `DateFormatter` locale drift. |
| **Safe URL query merge** | `qs`, `nuqs`, Next.js searchParams helpers | Block `__proto__`, `constructor`, and `prototype` keys during parsing/merging; sort keys deterministically when stringifying so shareable URLs stay stable. |
| **Capped retry backoff** | TanStack Query, AWS Full Jitter | Expose `computeBackoffDelayMs({ attempt, baseMs, maxMs, jitterRatio })` with pure finite clamping and injectable jitter so UI retry countdowns remain deterministic in unit tests. |

## Out-of-Scope Reconfirmation
- Charts/data-visualization engines and rich-text WYSIWYG editors remain explicitly out of scope.
