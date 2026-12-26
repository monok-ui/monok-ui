# OSS Benchmark — Wave 69: InputGroup, Delayed Spinner, Design Pack Distinction & WCAG 2.2 AA

- **Date:** 2026-12-26
- **Issue:** `MUI-P-349`
- **Sources surveyed:**
  - **Base UI v1 (MUI) & shadcn/ui** — `Input Group`, `Button Group`, `Field`, `Spinner`, `Empty`, `Kbd`, focus delegation, and zero-CSS-runtime headless primitives.
  - **HeroUI v3** — Tailwind v4 + React Aria accessibility foundations, `InputGroup` addons, `Spinner` reduced-motion semantics, and mobile drawer/sheet parity.
  - **Ark UI / Zag.js** — Finite-state-machine consistency across frameworks, MCP server + LLM-readable component specs, and strict separation of behavior from styling.
  - **React Aria Components (Adobe)** — Collection focus, RTL logical layouts, live region announcements, and deep internationalization.
  - **Mantine** — Unified loading/error props and rapid SaaS composition APIs.

## Gaps & Polish Opportunities Identified

1. **Design Pack vs Color Theme clarity (Direct user feedback + OSS parity):**
   - `Sculpted Solid`'s `crisp`, `matte`, and `warm` share identical spacing, typography, elevation formulas, and motion springs — differing in color palette and minor radii (`22/18/24`, `9999/12/9999`).
   - True Design Packs (`Sculpted Solid`, `Editorial`, `Liquid Glass`) differ fundamentally in material, radii (`22px` vs `0px` vs `26px`), elevation (`multi-layer` vs `none` vs `lens blur`), and typography (`sans` vs `serif`).
   - **Action:** Add a genuine **Design Pack switcher** (`Sculpted Solid` / `Editorial` / `Liquid Glass`) inside the live marketplace showcase (`website/`), displaying the **Color Theme** (`Crisp / Matte / Warm`) switcher specifically under `Sculpted Solid`.
2. **Delayed Spinner (`@monok-ui/core/spinner`):**
   - Fast responses (<150ms) flash spinners awkwardly and trigger noisy announcements (WCAG 2.2 / Mantine / shadcn/ui best practice).
   - **Action:** Model `delayMs` via named cancellable kernel timers (`idle -> waiting -> visible`), `prefers-reduced-motion` static indicator flag, and polite `role="status"` label contract.
3. **InputGroup (`@monok-ui/core/input-group`):**
   - Prefix/suffix icons, unit badges, clear actions, and submit buttons around an `<input>` are among the highest-requested primitives in shadcn/ui (`Input Group`) and HeroUI v3.
   - **Action:** Model focus-within, disabled/readOnly/invalid propagation, clear trigger visibility, and addon slot state as a zero-DOM `createStoreMachine`.
4. **Pure Safe URI Normalizer (`MonokUriService`, native module #39):**
   - Cross-platform apps (RN + uni-app + Web) frequently open deep links, webhook callbacks, and external URLs requiring strict RFC 3986 scheme validation (`http:`/`https:`/`mailto:` allowlist, rejecting `javascript:`/`data:`/`vbscript:`/whitespace/control chars), host extraction, and query-free canonicalization.
   - **Action:** Add pure Swift (`MonokUriService.swift`) and pure Kotlin (`MonokUriService.kt`) with 39/39 Expo + UTS bridge parity.
5. **Template #40 milestone (`@community/api-endpoint-badge`):**
   - Zero-core-coupling React + Vue + CSS badge for displaying HTTP method + endpoint path + latency pill in developer dashboards.
