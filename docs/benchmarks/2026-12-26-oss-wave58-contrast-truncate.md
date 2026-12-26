# Wave 58 OSS Benchmark — Native WCAG Contrast, Middle Truncation & Chord Matching

- **Date**: 2026-12-26
- **Issue**: `MUI-P-292`
- **Scope**: Native dynamic-ink contrast picking (`MonokContrastService`), middle-ellipsis ID/filename truncation (`text-truncate`), cross-platform keyboard chord matching (`shortcut-match`), and rollback alert cards (`@community/rollback-banner`).

## References Studied

| Pattern | Open-Source / Platform References | Key Takeaway Adopted in Monok UI |
| :--- | :--- | :--- |
| **WCAG 2.1 Contrast Utility** | W3C WCAG 2.1 relative luminance spec, `@monok-ui/tokens` | Enforce exact `0.04045` sRGB linearization cutoff (never stale `0.03928`) across Swift, Kotlin, and TypeScript so native badges/buttons always select `>= 4.5:1` foreground ink. |
| **Middle Truncation** | macOS Finder, GitHub short SHAs, VS Code tab labels | Split by Unicode code points (`Array.from(text)`), keeping prefix and trailing characters/extension intact so `deploy-log-2026.tar.gz` never loses `.tar.gz`. |
| **Chord Matching** | Tinykeys, Linear `Mod+K`, VS Code keybindings | Normalize modifier order (`Mod+Shift+Alt+Key`) and expand `Mod` to `Meta` on macOS/iOS vs `Control` on Windows/Linux. |

## Out-of-Scope Reconfirmation
- Charts/data-visualization engines and rich-text WYSIWYG editors remain explicitly out of scope.
