# OSS Benchmark — Wave 65: SemVer 2.0.0 Precedence & Advisory File `accept` Matching

- **Date:** 2026-12-26

## 1. Key Findings

1. **SemVer 2.0.0 Prerelease Precedence**:
   - Normal release outranks its prerelease (`1.0.0-alpha` < `1.0.0`).
   - Numeric identifiers compare numerically (`2` < `10`); non-numeric identifiers compare lexically in ASCII order; **numeric identifiers always have lower precedence than non-numeric identifiers** (`1.0.0-1` < `1.0.0-alpha`).
   - Build metadata (`+20261226`) does not affect precedence and should be visually dimmed in badges/banners.
2. **Client-Side `accept` Filtering (`react-dropzone` / `FilePond` / `Uppy`)**:
   - Client-reported `file.type` and extension matching are strictly **UX affordances**, never security controls. Server-side magic-byte validation + randomized storage filenames remain mandatory.

## 2. Applied in Wave 65

- **`MonokSemverService` (#35 milestone!)**: Pure Swift/Kotlin/RN/UTS SemVer 2.0.0 parser & comparator.
- **`@monok-ui/core` (`128 → 130` milestone!)**: `./semver-2`, `./file-accept`.
- **Web + RN `wave65`**: `VersionBadge`, `UpdateBanner` (**55 Sculpted Solid CSS**), plus RN `MaskedValueTextRN`, `DurationPillRN`, `SemverBadgeRN` (**52 RN targets**).
- **Registry**: **`210` MIT manifests milestone!**
