# MUI-P-333: OSS Benchmark — RFC 9110 `Retry-After` & POSIX/PowerShell Shell Escaping

- **Status:** closed
- **Type:** docs
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Benchmark RFC 9110 `Retry-After` (`delta-seconds` vs HTTP-date, clock-skew mitigation) + IETF RateLimit headers, and secure "Copy as CLI/cURL" escaping across POSIX (`'\''`) and PowerShell (`''`, `curl.exe` alias hazard, control-character stripping).
