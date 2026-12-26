# OSS Benchmark — Wave 66: RFC 9110 `Retry-After` & Shell-Safe Copy Snippets

- **Date:** 2026-12-26

## 1. Key Findings

1. **RFC 9110 `Retry-After` & IETF RateLimit Headers**:
   - Prefer `delta-seconds` (non-negative decimal integer) over HTTP-date to eliminate NTP clock-skew bugs in countdown banners.
   - When parsing HTTP-date headers, clamp `(targetEpochMs - nowEpochMs)` to `[0, maxMs]` so stale server clocks never render negative waits or hang indefinitely.
2. **Secure Shell Escaping for Copyable CLI / cURL Snippets**:
   - **POSIX (`sh`/`bash`/`zsh`)**: single-quote outer wrapper and escape internal `'` as `'\''` (backslash escaping fails inside single quotes!).
   - **PowerShell**: escape internal `'` as `''` inside single quotes, and emit `curl.exe` instead of aliased `curl` (`Invoke-WebRequest`).
   - Strip ASCII control characters (`\u0000-\u001f`, `\u007f`) and normalize smart quotes (`“ ” ‘ ’`) before quoting to mitigate clipboard smuggling.

## 2. Applied in Wave 66

- **`MonokRetryAfterService` (#36)**: Pure Swift/Kotlin/RN/UTS RFC 9110 `delta-seconds` parser.
- **`@monok-ui/core` (`130 → 132`)**: `./retry-after`, `./shell-quote`.
- **`wave66` adapters + `Sculpted Solid` 56 CSS**: `RetryAfterBanner`, `ShellSnippetBlock`.
- **Community #37**: `@community/cli-install-card` (`POSIX`/`PowerShell` snippet card, SHA-256 verified).
