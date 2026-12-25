# OSS Benchmark — Wave 34 (Biometric Auth, RangeSlider, Menubar)

- **Date:** 2026-12-26
- **Issue:** `MUI-P-163`
- **Scope check:** Zero charts/data-viz, zero rich-text editors, zero `backdrop-filter` defaults.

## Primary Sources Reviewed

1. **Expo LocalAuthentication (`expo-local-authentication`), Apple `LAContext`, Android `BiometricPrompt`**
   - Always cascade pre-checks (`hasHardware` -> `isEnrolled` -> `securityLevel`) before invoking the OS biometric prompt.
   - Normalize disparate platform error codes (`LAError` `-2/-3/-6/-8/-9` vs Android `ERROR_LOCKOUT`/`ERROR_LOCKOUT_PERMANENT`/`ERROR_NO_BIOMETRICS`/`ERROR_NO_DEVICE_CREDENTIAL`) into one typed cross-platform outcome enum (`authenticated`, `user_cancel`, `user_fallback`, `lockout`, `lockout_permanent`, `not_enrolled`, `no_hardware`, `passcode_not_set`, `unavailable`).
   - **Monok UI decision (`MUI-P-165`):** Add 11th shared zero-RN/UTS native module `MonokBiometricService.{swift,kt}` using built-in OS SDK APIs (`LocalAuthentication` on iOS, platform `BiometricPrompt`/`BiometricManager` on Android API 28/29+ with zero AndroidX dependency), preventing infinite lockout retry loops and validating non-empty prompt reasons.

2. **Mantine `RangeSlider` & WAI-ARIA APG Multi-Thumb Slider**
   - Dual independent `role="slider"` thumbs (`min`/`max`), each exposing its own tab stop, `aria-valuemin`/`max`/`now`/`valuetext`, `minDistance` gap enforcement, non-crossing clamp, RTL horizontal arrow mirroring, `PageUp`/`PageDown` large steps, and `Home`/`End` boundary jumps.
   - **Monok UI decision (`MUI-P-166`):** Add zero-DOM `range-slider.ts` machine reusing finite-number clamping.

3. **Base UI `Menubar` & WAI-ARIA APG Menubar Pattern**
   - Persistent horizontal `role="menubar"` with `ArrowLeft`/`ArrowRight` wrapping (RTL-mirrored), `ArrowDown` opening focused submenu onto its first enabled item, `Escape` closing and restoring trigger focus, `loopFocus`, and type-ahead character navigation.
   - **Monok UI decision (`MUI-P-166`):** Add zero-DOM `menubar.ts` machine.

4. **Community Marketplace Diversity**
   - **Monok UI decision (`MUI-P-167`):** Ship 6th independent `@community/*` source template (`@community/shortcuts-card`: grouped `<kbd>` cheat sheet with live search & zero core coupling).
