# OSS Component Benchmark — Wave 73 (`Fieldset` & W3C Safe `Origin` Matcher)

- **Date:** 2026-12-26
- **Scope:** `@monok-ui/core`, `@monok-ui/{react,vue,angular}`, `@monok-ui/design-sculpted-solid`, `MonokNativeCore` (#43)
- **Sources surveyed:** Base UI v1 (`Fieldset`), Ark UI (`Field.Root`), W3C/WHATWG URL Standard (`Origin` triple: `scheme + host + port`), MDN CORS / `postMessage` origin-checking guidance

## Key Findings

### 1. `Fieldset` (Flex Layout Bugs & Contextual State Propagation)
- Native HTML `<fieldset>` has longstanding browser layout bugs with `display: flex` / `grid`, and propagates `disabled` implicitly without sharing `invalid`, `required`, or `aria-describedby` cleanly to nested custom controls.
- Base UI and Ark UI resolve this with a contextual state root (`role="group"`, `aria-labelledby`, `aria-describedby`, `aria-invalid`) that cascades `disabled` / `invalid` / `required` deterministically across child fields.
- **Monok UI decision:** Implement `createFieldsetMachine` (`@monok-ui/core/fieldset`) projecting `role: 'group'`, stable `aria-labelledby` / `aria-describedby` links, and contextual `disabled`/`invalid`/`required`/`readOnly` flags.

### 2. W3C Safe `Origin` Validation (Anti-Prefix-Spoof)
- Naive `origin.startsWith('https://example.com')` checks are vulnerable to `https://example.com.attacker.tld`, uppercase scheme bypasses, default port mismatches (`:443` vs omitted), and opaque `null` origins.
- **Monok UI decision:** Add zero-DOM `parseSafeOrigin` / `isAllowedOrigin` (`@monok-ui/core/safe-origin`) normalizing default ports (`http:80`, `https:443`), lowercasing scheme & host, rejecting credentials/paths/queries/fragments/opaque `null`, and matching allowlists strictly on exact `(scheme, host, port)` triples — mirrored by pure Swift/Kotlin `MonokOriginService` (#43).
