# Wave 56 OSS Benchmark — Safe Deep-Link Parsing, Ref-Counted ScrollLock & Status Strips

- **Date**: 2026-12-26
- **Issue**: `MUI-P-282`
- **Scope**: Universal/custom-scheme deep-link validation (`MonokDeepLinkParserService`), nested overlay scroll-lock leasing (`scroll-lock`), discrete step nav (`stepper-nav`), and status-page SLA pill strips (`@community/sla-uptime-strip`).

## References Studied

| Pattern | Open-Source / Platform References | Key Takeaway Adopted in Monok UI |
| :--- | :--- | :--- |
| **Safe deep-link parser** | Expo Router / React Navigation linking validation, Apple Universal Links security checklists | Reject control characters, embedded credentials (`user:pass@`), unapproved schemes, and `..` path traversal segments before handing routes to app routers. |
| **Ref-counted ScrollLock** | Radix `react-remove-scroll`, Zag `preventBodyScroll`, Ark UI overlays | Mirror `MonokKeepAwakeService` tag leases in zero-DOM JS (`createScrollLockManager`): closing a nested popover never unlocks body scroll while a parent dialog remains open. |
| **SLA Uptime Strip** | Atlassian Statuspage / BetterStack / Cachet discrete status segments | Pure discrete CSS status pills (`operational` / `degraded` / `outage`) with accessible `aria-label` descriptions — strictly zero charting/SVG data-viz engines. |

## Out-of-Scope Reconfirmation
- Charts/data-visualization engines and rich-text WYSIWYG editors remain explicitly out of scope.
