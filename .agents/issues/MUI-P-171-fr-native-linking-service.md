# MUI-P-171: 12th shared native module MonokLinkingService (Tahoe verified)

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Add pure Swift/Kotlin `MonokLinkingService.{swift,kt}` enforcing `https:` by default, exact / `*.domain` allowlist matching (blocking suffix spoofs), rejecting embedded credentials & control chars, blocking `javascript:`/`file:`/`data:`/`intent:`, and supporting opt-in `mailto:`/`tel:`.
