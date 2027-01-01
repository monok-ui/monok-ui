# Roadmap & Stability Policy

## Maturity lifecycle

Every work manifest (`styles/*/manifest.json`, `components/*/manifest.json`) and `native/manifest.json` declares per-target maturity:

```text
experimental  ->  preview  ->  stable  ->  deprecated
```

| Stage | Meaning |
| --- | --- |
| `experimental` | Default until a target passes the conformance acceptance suite on that platform. |
| `preview` | Passed the conformance acceptance suite on that platform (tracked by `ACCEPTED_WORKS` in `scripts/verify-registry-exports.ts`). |
| `stable` | Verified on physical devices, screen readers, and native CI with evidence recorded in `registry/verifications/`. |
| `deprecated` | Retained temporarily with a documented replacement path. |

No package is published to npm yet, and no target is `stable`.

## Current status

| Target | Package / Location | Maturity |
| --- | --- | --- |
| **Feature components** | `@monok-ui/{glow-tile,player-card,track-list,waveform}` | `preview` on React, Vue, Angular, and React Native (`react-native-web` tested in browser). |
| **Styles** | `@monok-ui/{liquid-glass,sculpted-solid}` | `experimental` on React, Vue, Angular, and React Native (`HoverCard` web-only). |
| **Native services** | `@monok/native-services` (`native/ios`, `native/android`, `@monok-ui/rn-native`) | `experimental`. |
| **Unfinished source** | `styles/nocturne`, `styles/editorial` | Not packages; not in the registry. |

## Milestones

- **Redesign**: new visual design across all components, removing temporary compat items listed in [KNOWN_ISSUES.md](./KNOWN_ISSUES.md).
- **Physical device verification**: complete [PHYSICAL_DEVICE_CHECKLIST.md](./PHYSICAL_DEVICE_CHECKLIST.md) on real iOS and Android devices and record verification files under `registry/verifications/`.
- **Gradle CI**: add CI builds linking `@monok-ui/rn-native` with Android Gradle.
- **Documentation site & npm publishing**: update `monok-ui.github.io` to import `styles/*` and `components/*`, then publish packages to npm.
