# MUI-P-188: 13th shared native module MonokNetworkService (Tahoe verified)

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Add pure Swift (`NWPathMonitor` with `[weak self]` + `cancel()`) and pure Kotlin (`ConnectivityManager` + `NET_CAPABILITY_VALIDATED` + `NET_CAPABILITY_NOT_METERED` + explicit `unregisterNetworkCallback`) `MonokNetworkService.{swift,kt}`, distinguishing `online`/`unvalidated`/`offline` and surfacing `shouldDegradeMedia`.
