# OSS Benchmark — Wave 44: Native Locale/RTL, DisclosureGroup & InlineConfirm

Date: `2026-12-26`
Issue: `MUI-P-225`

## 1. `expo-localization` → `MonokLocaleService.{swift,kt}` (18th Native Module)

- **Sources**:
  - [Expo Localization](https://docs.expo.dev/versions/latest/sdk/localization/)
  - iOS `Locale.current` + `Locale.preferredLanguages` + `DateFormatter.dateFormat(fromTemplate: "j", ...)`
  - Android `Locale.getDefault()` + `TextUtils.getLayoutDirectionFromLocale` + `DateFormat.is24HourFormat(context)`
- **Contract**: Normalized `LocaleSnapshot { languageTag, languageCode, regionCode, isRTL, uses24HourClock, currencyCode }` with deterministic RTL language classification (`ar`, `he`, `iw`, `fa`, `ur`, `ps`, `ckb`, `dv`, `yi`).

## 2. React Aria `DisclosureGroup` → `packages/core/src/machines/disclosure-group.ts`

- **Source**: [React Aria DisclosureGroup](https://react-spectrum.adobe.com/react-aria/DisclosureGroup.html)
- **Contract**: `allowsMultipleExpanded`, `expandedIds`, `TOGGLE`, `EXPAND`, `COLLAPSE`, `EXPAND_ALL`, `COLLAPSE_ALL`, `disabled` guards.

## 3. Inline Two-Step Confirm Delete → `packages/core/src/machines/inline-confirm.ts`

- **UX Insight**: Mitigates the accidental **double-click trap** by enforcing a default `armingGuardMs = 250ms` before a second click commits confirmation, auto-reverts after `autoResetMs = 4000ms`, retains focus in place, and exposes `phase: 'idle' | 'armed' | 'confirmed'` for `aria-live="polite"` announcements.
