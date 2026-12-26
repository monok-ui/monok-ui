package monok.core

/**
 * Pure JVM runtime test suite for `monok.core` non-UI contracts.
 * Executes directly on JDK 17 + android-36/android.jar via `kotlinc` + `java` (no emulator needed).
 */
fun assertEq(name: String, expected: Any?, actual: Any?) {
    if (expected != actual) {
        throw AssertionError("[$name] expected=<$expected> actual=<$actual>")
    }
}

fun main() {
    // 1. DatePicker ISO leap-year validation & clamping
    assertEq("leap-2024", MonokDatePickerService.DateParts(2024, 2, 29), MonokDatePickerService.parseIsoDate("2024-02-29"))
    assertEq("nonleap-2026", null, MonokDatePickerService.parseIsoDate("2026-02-29"))
    assertEq("bad-month", null, MonokDatePickerService.parseIsoDate("2026-13-01"))
    assertEq("clamp-min", "2026-12-01", MonokDatePickerService.clampIsoDate("2026-11-10", "2026-12-01", "2026-12-31"))
    assertEq("clamp-max", "2026-12-31", MonokDatePickerService.clampIsoDate("2027-01-10", "2026-12-01", "2026-12-31"))

    // 2. MediaPreview URL guard & index clamp
    assertEq("url-https", true, MonokMediaPreviewService.isAllowedMediaUrl("https://monok.ui/img.png"))
    assertEq("url-block-js", false, MonokMediaPreviewService.isAllowedMediaUrl("javascript:alert(1)"))
    assertEq("clamp-hi", 2, MonokMediaPreviewService.clampIndex(99, 3))
    assertEq("clamp-lo", 0, MonokMediaPreviewService.clampIndex(-4, 3))

    // 3. WheelPicker normalization
    val cols = listOf(
        listOf(WheelPickerOption("a", "A"), WheelPickerOption("b", "B")),
        listOf(WheelPickerOption("1", "1")),
        emptyList()
    )
    assertEq("wheel-norm", listOf(1, 0, 0), MonokWheelPickerService.normalizeIndices(listOf(99, -5), cols))

    // 4. ToastQueue bounds & dismiss
    val q = MonokToastQueue(maxVisible = 2)
    q.enqueue(NativeToastMessage("1", "One", NativeToastTone.INFO, 10))
    q.enqueue(NativeToastMessage("2", "Two", NativeToastTone.SUCCESS, 1200))
    val snap = q.enqueue(NativeToastMessage("3", "Three", NativeToastTone.WARNING, 1500))
    assertEq("toast-ids", listOf("3", "2"), snap.map { it.id })
    assertEq("toast-clamp", 500, NativeToastMessage("c", "x", rawDurationMs = 10).durationMs)
    assertEq("toast-dismiss", listOf("2"), q.dismiss("3").map { it.id })

    // 5. ThemePayload fromMap NaN/negative radius guard
    val tp = MonokThemePayload.fromMap(
        mapOf(
            "mode" to "light",
            "isDark" to false,
            "canvas" to "#F2F3F7",
            "surface" to "#FFFFFF",
            "fgPrimary" to "#111318",
            "fgSecondary" to "#5D6472",
            "actionBackground" to "#0062D6",
            "actionForeground" to "#FFFFFF",
            "destructive" to "#C4341E",
            "radiusCard" to Double.NaN
        )
    )
    assertEq("theme-radius-fallback", 16.0, tp?.radiusCard)

    // 6. ThemePayload pure Kotlin hex -> Android ARGB normalization (avoids android.jar Color stub)
    assertEq("hex-rgb", "#FFFF8800", MonokThemePayload.toAndroidArgbHex("#f80"))
    assertEq("hex-rrggbb", "#FF0062D6", MonokThemePayload.toAndroidArgbHex("  #0062d6  "))
    assertEq("hex-rrggbbaa-rotate", "#80112233", MonokThemePayload.toAndroidArgbHex("#11223380"))
    assertEq("hex-no-hash", "#CCFFFFFF", MonokThemePayload.toAndroidArgbHex("ffffffcc"))
    assertEq("hex-invalid-len", null, MonokThemePayload.toAndroidArgbHex("#12345"))
    assertEq("hex-invalid-char", null, MonokThemePayload.toAndroidArgbHex("#12GG56"))
    assertEq("hex-blank", null, MonokThemePayload.toAndroidArgbHex("   "))
    assertEq("hex-null", null, MonokThemePayload.toAndroidArgbHex(null))

    // 7. DatePicker time parsing & formatting parity with iOS
    assertEq("time-valid", MonokDatePickerService.TimeParts(14, 30), MonokDatePickerService.parseIsoTime("14:30"))
    assertEq("time-bad-hour", null, MonokDatePickerService.parseIsoTime("24:00"))
    assertEq("time-bad-min", null, MonokDatePickerService.parseIsoTime("12:60"))
    assertEq("time-format-clamp", "23:59", MonokDatePickerService.formatIsoTime(99, 75))

    // 8. ShareService URL security & payload builder parity with iOS
    assertEq("share-https", "https://monok.ui/m", validateShareUrl("  https://monok.ui/m  "))
    assertEq("share-http", "http://example.com", validateShareUrl("http://example.com"))
    assertEq("share-block-js", null, validateShareUrl("javascript:alert(1)"))
    assertEq("share-block-file", null, validateShareUrl("file:///etc/passwd"))
    assertEq("share-empty", null, buildShareBody(ShareRequest("s1", text = "   ", url = "data:text/html,hi")))
    assertEq(
        "share-combined",
        "Check Monok\nhttps://monok.ui",
        buildShareBody(ShareRequest("s2", text = "Check Monok", url = "https://monok.ui"))
    )

    // 9. ClipboardService validation & sensitive flag parity with iOS
    val cbNormal = validateClipboardWrite(ClipboardWriteRequest(text = "Hello Monok"))
    assertEq("cb-normal-ok", ClipboardOutcome.OK, cbNormal.outcome)
    assertEq("cb-normal-bytes", 11, cbNormal.byteLength)
    assertEq("cb-normal-local", false, cbNormal.localOnlyApplied)

    val cbSecret = validateClipboardWrite(
        ClipboardWriteRequest(text = "otp-984210", isSensitive = true, expiresInSeconds = 120.0)
    )
    assertEq("cb-secret-ok", ClipboardOutcome.OK, cbSecret.outcome)
    assertEq("cb-secret-sensitive", true, cbSecret.sensitiveApplied)
    assertEq("cb-secret-local", true, cbSecret.localOnlyApplied)

    assertEq("cb-empty", ClipboardOutcome.EMPTY, validateClipboardWrite(ClipboardWriteRequest(text = "")).outcome)
    assertEq(
        "cb-too-large",
        ClipboardOutcome.PAYLOAD_TOO_LARGE,
        validateClipboardWrite(ClipboardWriteRequest(text = "123456", maxUtf8Bytes = 4)).outcome
    )
    assertEq(
        "cb-ttl-neg",
        ClipboardOutcome.INVALID_EXPIRATION,
        validateClipboardWrite(ClipboardWriteRequest(text = "abc", expiresInSeconds = -1.0)).outcome
    )
    assertEq(
        "cb-ttl-nan",
        ClipboardOutcome.INVALID_EXPIRATION,
        validateClipboardWrite(ClipboardWriteRequest(text = "abc", expiresInSeconds = Double.NaN)).outcome
    )
    assertEq(
        "cb-ttl-huge",
        ClipboardOutcome.INVALID_EXPIRATION,
        validateClipboardWrite(ClipboardWriteRequest(text = "abc", expiresInSeconds = 999_999.0)).outcome
    )

    // 10. BiometricService error mapping & validation parity with iOS
    assertEq("bio-lockout", BiometricOutcome.LOCKOUT, mapAndroidBiometricErrorCode(7))
    assertEq("bio-lockout-perm", BiometricOutcome.LOCKOUT_PERMANENT, mapAndroidBiometricErrorCode(9))
    assertEq("bio-cancel", BiometricOutcome.USER_CANCEL, mapAndroidBiometricErrorCode(10))
    assertEq("bio-none-enrolled", BiometricOutcome.NOT_ENROLLED, mapAndroidBiometricErrorCode(11))
    assertEq("bio-no-hw", BiometricOutcome.NO_HARDWARE, mapAndroidBiometricErrorCode(12))
    assertEq("bio-fallback", BiometricOutcome.USER_FALLBACK, mapAndroidBiometricErrorCode(13))
    assertEq("bio-no-cred", BiometricOutcome.PASSCODE_NOT_SET, mapAndroidBiometricErrorCode(14))
    assertEq("bio-invalid-req", BiometricOutcome.INVALID_REQUEST, validateBiometricRequest(BiometricAuthRequest("b1", "   "))?.outcome)
    assertEq("bio-valid-req", null, validateBiometricRequest(BiometricAuthRequest("b2", "Unlock vault")))

    // 11. LinkingService HTTPS allowlist & spoof protection parity with iOS
    assertEq(
        "link-wildcard-ok",
        LinkingOutcome.OPENED,
        validateExternalUrl(OpenUrlRequest("https://docs.monok.ui/guide", allowedDomains = listOf("*.monok.ui")))
    )
    assertEq(
        "link-suffix-spoof",
        LinkingOutcome.BLOCKED_HOST,
        validateExternalUrl(OpenUrlRequest("https://evil-monok.ui/phish", allowedDomains = listOf("*.monok.ui")))
    )
    assertEq("link-block-http", LinkingOutcome.BLOCKED_SCHEME, validateExternalUrl(OpenUrlRequest("http://monok.ui")))
    assertEq("link-block-js", LinkingOutcome.BLOCKED_SCHEME, validateExternalUrl(OpenUrlRequest("javascript:alert(1)")))
    assertEq("link-block-intent", LinkingOutcome.BLOCKED_SCHEME, validateExternalUrl(OpenUrlRequest("intent://evil")))
    assertEq("link-block-creds", LinkingOutcome.INVALID_URL, validateExternalUrl(OpenUrlRequest("https://u:p@monok.ui")))
    assertEq(
        "link-mailto-optin",
        LinkingOutcome.OPENED,
        validateExternalUrl(OpenUrlRequest("mailto:hi@monok.ui", allowMailtoTel = true))
    )

    // 12. NetworkService classification parity with iOS
    val netOffline = classifyNetworkState(hasInternet = false, isValidated = false, transport = NetworkTransport.WIFI, isMetered = true)
    assertEq("net-offline", NetworkReachability.OFFLINE, netOffline.reachability)
    assertEq("net-offline-degrade", true, netOffline.shouldDegradeMedia)
    val netCaptive = classifyNetworkState(hasInternet = true, isValidated = false, transport = NetworkTransport.WIFI, isMetered = false)
    assertEq("net-captive", NetworkReachability.UNVALIDATED, netCaptive.reachability)
    assertEq("net-captive-degrade", true, netCaptive.shouldDegradeMedia)
    val netWifi = classifyNetworkState(hasInternet = true, isValidated = true, transport = NetworkTransport.WIFI, isMetered = false)
    assertEq("net-wifi-ok", false, netWifi.shouldDegradeMedia)
    val netCell = classifyNetworkState(hasInternet = true, isValidated = true, transport = NetworkTransport.CELLULAR, isMetered = true, isConstrained = true)
    assertEq("net-cell-degrade", true, netCell.shouldDegradeMedia)

    // 13. KeepAwakeService tag-based ref-counted lease parity with iOS
    val awakeTransitions = mutableListOf<Boolean>()
    val keepAwake = KeepAwakeLeaseManager { active -> awakeTransitions.add(active) }
    assertEq("awake-initial", false, keepAwake.isActive())
    val awake1 = keepAwake.activate("  video  ")
    assertEq("awake-1-active", true, awake1.isActive)
    assertEq("awake-1-tags", listOf("video"), awake1.activeTags)
    keepAwake.activate("video") // duplicate idempotent
    val awake2 = keepAwake.activate("   ") // blank -> default
    assertEq("awake-2-tags", listOf("default", "video"), awake2.activeTags)
    keepAwake.deactivate("missing")
    val afterVideo = keepAwake.deactivate("video")
    assertEq("awake-still-active", true, afterVideo.isActive)
    assertEq("awake-remaining", listOf("default"), afterVideo.activeTags)
    val afterDefault = keepAwake.deactivate(null)
    assertEq("awake-released", false, afterDefault.isActive)
    assertEq("awake-transitions-1", listOf(true, false), awakeTransitions)
    keepAwake.activate("qr")
    keepAwake.activate("nav")
    val cleared = keepAwake.releaseAll()
    assertEq("awake-clear-all", false, cleared.isActive)
    assertEq("awake-transitions-2", listOf(true, false, true, false), awakeTransitions)

    // 14. OrientationService semantic lock parser & state tracker parity with iOS
    assertEq("orient-parse-portrait", OrientationLock.PORTRAIT, OrientationLock.parse("  PORTRAIT "))
    assertEq("orient-parse-left", OrientationLock.LANDSCAPE_LEFT, OrientationLock.parse("landscape_left"))
    assertEq("orient-parse-fallback", OrientationLock.UNLOCKED, OrientationLock.parse("bogus"))
    assertEq("orient-portrait-flag", true, OrientationLock.PORTRAIT.isPortraitLocked)
    assertEq("orient-landscape-flag", true, OrientationLock.LANDSCAPE_RIGHT.isLandscapeLocked)
    val orientMgr = OrientationLockManager { lock -> lock == OrientationLock.LANDSCAPE }
    val orientLocked = orientMgr.setLock(OrientationLock.LANDSCAPE)
    assertEq("orient-locked", OrientationLock.LANDSCAPE, orientLocked.lock)
    assertEq("orient-pref-only", true, orientLocked.preferenceOnly)
    val orientUnlocked = orientMgr.unlock()
    assertEq("orient-unlocked", OrientationLock.UNLOCKED, orientUnlocked.lock)

    // 15. DeviceStateService power & thermal graded fallback parity with iOS
    assertEq("thermal-none", DeviceThermalLevel.NOMINAL, mapAndroidThermalStatus(0))
    assertEq("thermal-mod", DeviceThermalLevel.FAIR, mapAndroidThermalStatus(2))
    assertEq("thermal-severe", DeviceThermalLevel.SERIOUS, mapAndroidThermalStatus(3))
    assertEq("thermal-crit", DeviceThermalLevel.CRITICAL, mapAndroidThermalStatus(4))
    val normalState = classifyDevicePowerThermal(isLowPowerMode = false, thermalLevel = DeviceThermalLevel.NOMINAL)
    assertEq("dev-normal-blur", false, normalState.shouldDisableOpticalBlur)
    val lowPowerState = classifyDevicePowerThermal(isLowPowerMode = true, thermalLevel = DeviceThermalLevel.NOMINAL)
    assertEq("dev-lowpower-motion", true, lowPowerState.shouldThrottleMotion)
    val severeState = classifyDevicePowerThermal(isLowPowerMode = false, thermalLevel = DeviceThermalLevel.SERIOUS)
    assertEq("dev-severe-blur", true, severeState.shouldDisableOpticalBlur)

    // 16. BrightnessService clamping & baseline restore parity with iOS
    assertEq("bright-nan", null, BrightnessOverrideManager.clampLevel(Float.NaN))
    assertEq("bright-clamp-hi", 1f, BrightnessOverrideManager.clampLevel(1.5f))
    assertEq("bright-clamp-lo", 0f, BrightnessOverrideManager.clampLevel(-0.2f))
    var brightnessCleared = false
    val brightnessWrites = mutableListOf<Float>()
    val brightMgr = BrightnessOverrideManager(
        readCurrent = { 0.4f },
        applyLevel = { lvl -> brightnessWrites.add(lvl) },
        clearOverride = { brightnessCleared = true }
    )
    val b1 = brightMgr.saveAndSet(1f)
    assertEq("bright-b1-saved", 0.4f, b1.savedLevel)
    val b2 = brightMgr.saveAndSet(0.75f)
    assertEq("bright-b2-baseline", 0.4f, b2.savedLevel)
    val bRestored = brightMgr.restore()
    assertEq("bright-restored", false, bRestored.isOverridden)
    assertEq("bright-cleared-flag", true, brightnessCleared)
    assertEq("bright-writes", listOf(1f, 0.75f), brightnessWrites)

    // 17. LocaleService RTL detection & normalization parity with iOS
    assertEq("loc-rtl-ar", true, isRtlLanguageCode("ar-SA"))
    assertEq("loc-rtl-he", true, isRtlLanguageCode("he_IL"))
    assertEq("loc-rtl-fa", true, isRtlLanguageCode("fa"))
    assertEq("loc-ltr-zh", false, isRtlLanguageCode("zh-CN"))
    assertEq("loc-ltr-en", false, isRtlLanguageCode("en-US"))
    assertEq("loc-norm-zh", "zh-CN", normalizeLocaleTag("  zh_CN "))
    assertEq("loc-norm-empty", "en-US", normalizeLocaleTag(""))
    val arSnap = snapshotFromLocale(java.util.Locale.forLanguageTag("ar-SA"), true)
    assertEq("loc-ar-rtl", true, arSnap.isRTL)
    assertEq("loc-ar-24h", true, arSnap.uses24HourClock)

    // 18. ScreenSecurityService ref-counted tag leases parity with iOS
    val secTransitions = mutableListOf<Boolean>()
    val secMgr = ScreenSecurityLeaseManager { enabled -> secTransitions.add(enabled) }
    val sec1 = secMgr.enable("otp")
    assertEq("sec-1-on", true, sec1.isProtected)
    secMgr.enable("api-key")
    val sec2 = secMgr.disable("otp")
    assertEq("sec-2-still-on", true, sec2.isProtected)
    assertEq("sec-2-tags", listOf("api-key"), sec2.activeTags)
    val secOff = secMgr.releaseAll()
    assertEq("sec-off", false, secOff.isProtected)
    assertEq("sec-transitions", listOf(true, false), secTransitions)

    // 19. AppMetaService semver comparator & channel inference parity with iOS
    assertEq("meta-eq", 0, MonokAppMetaHelper.compareSemver("v1.2.3", "1.2.3"))
    assertEq("meta-lt", -1, MonokAppMetaHelper.compareSemver("1.2.0", "1.10.0"))
    assertEq("meta-gt", 1, MonokAppMetaHelper.compareSemver("2.0.0-beta.1", "1.9.9"))
    assertEq("meta-ch-debug", AppInstallChannel.DEBUG, MonokAppMetaHelper.inferChannel(true, "com.android.vending"))
    assertEq("meta-ch-play", AppInstallChannel.PLAY, MonokAppMetaHelper.inferChannel(false, "com.android.vending"))
    assertEq("meta-ch-side", AppInstallChannel.SIDELOAD, MonokAppMetaHelper.inferChannel(false, null))

    // 20. BatteryService level/scale normalization & low-battery parity with iOS
    assertEq("bat-unknown", null, MonokBatteryHelper.normalizeLevelScale(-1, 100))
    assertEq("bat-zero-scale", null, MonokBatteryHelper.normalizeLevelScale(50, 0))
    assertEq("bat-pct", 75, MonokBatteryHelper.normalizeLevelScale(3, 4))
    val batLow = MonokBatteryHelper.classify(15, 100, BatteryChargeState.UNPLUGGED)
    assertEq("bat-low-flag", true, batLow.isLowBattery)
    assertEq("bat-low-chg", false, batLow.isCharging)
    val batChg = MonokBatteryHelper.classify(15, 100, BatteryChargeState.CHARGING)
    assertEq("bat-chg-not-low", false, batChg.isLowBattery)
    assertEq("bat-chg-flag", true, batChg.isCharging)

    // 21. CryptoService SHA-256 & CSPRNG length clamping parity with iOS
    assertEq(
        "crypto-sha256",
        "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
        MonokCryptoService.sha256Hex("hello")
    )
    assertEq("crypto-uuid-len", 36, MonokCryptoService.randomUuid().length)
    assertEq("crypto-hex-16", 32, MonokCryptoService.randomHexBytes(16).length)
    assertEq("crypto-hex-min", 2, MonokCryptoService.randomHexBytes(0).length)
    assertEq("crypto-hex-max", 512, MonokCryptoService.randomHexBytes(999).length)

    // 22. DeviceInfoService emulator heuristic & form-factor parity with iOS
    assertEq("dev-emu-yes", true, MonokDeviceInfoHelper.detectEmulator("generic/sdk", "Android SDK built for x86_64", "Google", "ranchu"))
    assertEq("dev-emu-no", false, MonokDeviceInfoHelper.detectEmulator("google/husky/15", "Pixel 8 Pro", "Google", "zuma"))
    assertEq("dev-ff-tv", DeviceFormFactor.TV, MonokDeviceInfoHelper.classifyFormFactor(720, true))
    assertEq("dev-ff-tab", DeviceFormFactor.TABLET, MonokDeviceInfoHelper.classifyFormFactor(600, false))
    assertEq("dev-ff-ph", DeviceFormFactor.PHONE, MonokDeviceInfoHelper.classifyFormFactor(390, false))
    assertEq("dev-ff-unk", DeviceFormFactor.UNKNOWN, MonokDeviceInfoHelper.classifyFormFactor(0, false))

    // 23. AccessibilityService reduce-motion & font-scale parity with iOS
    val a11yNormal = MonokAccessibilityHelper.classify(false, 1f, false, 1f)
    assertEq("a11y-norm-rm", false, a11yNormal.reduceMotionEnabled)
    assertEq("a11y-norm-lt", false, a11yNormal.prefersLargeText)
    val a11yLarge = MonokAccessibilityHelper.classify(true, 0f, true, 1.4f)
    assertEq("a11y-lg-rm", true, a11yLarge.reduceMotionEnabled)
    assertEq("a11y-lg-lt", true, a11yLarge.prefersLargeText)
    assertEq("a11y-lg-sr", true, a11yLarge.screenReaderEnabled)
    val a11yBad = MonokAccessibilityHelper.classify(false, 1f, false, Float.NaN)
    assertEq("a11y-nan-scale", 1f, a11yBad.fontScale)

    // Keyboard insets (#25 milestone)
    val kbHidden = MonokKeyboardHelper.normalize(0.0, 250)
    assertEq("kb-hidden-vis", false, kbHidden.isVisible)
    val kbShown = MonokKeyboardHelper.normalize(312.5, 280)
    assertEq("kb-shown-vis", true, kbShown.isVisible)
    assertEq("kb-shown-h", 312.5, kbShown.heightPx)
    val kbNan = MonokKeyboardHelper.normalize(Double.NaN, 2500)
    assertEq("kb-nan-h", 0.0, kbNan.heightPx)
    assertEq("kb-clamp-max-dur", 1000, kbNan.animationDurationMs)
    val kbNeg = MonokKeyboardHelper.normalize(-20.0, -5)
    assertEq("kb-clamp-min-dur", 0, kbNeg.animationDurationMs)

    // Read-only permission status (#26)
    assertEq("perm-cap-parse", MonokPermissionCapability.CAMERA, MonokPermissionCapability.parse(" CAMERA "))
    assertEq("perm-cap-unknown", null, MonokPermissionCapability.parse("nfc"))
    val pAsk = MonokPermissionStatusHelper.fromAndroidGrantCode(MonokPermissionCapability.CAMERA, -1, false)
    assertEq("perm-ask-state", MonokPermissionState.NOT_DETERMINED, pAsk.state)
    assertEq("perm-ask-prompt", true, pAsk.canRequestPrompt)
    val pDenied = MonokPermissionStatusHelper.fromAndroidGrantCode(MonokPermissionCapability.LOCATION, -1, true)
    assertEq("perm-denied-settings", true, pDenied.shouldOpenSettings)
    val pGranted = MonokPermissionStatusHelper.fromAndroidGrantCode(MonokPermissionCapability.CONTACTS, 0, false)
    assertEq("perm-granted", MonokPermissionState.GRANTED, pGranted.state)

    // Safe deep-link parser (#27)
    val dlOk = MonokDeepLinkParserService.parse("monok://app/settings/security?tab=keys")
    assertEq("dl-ok", true, dlOk.isValid)
    assertEq("dl-path", "/settings/security", dlOk.path)
    assertEq("dl-query", "keys", dlOk.query["tab"])
    val dlBadScheme = MonokDeepLinkParserService.parse("javascript:alert(1)")
    assertEq("dl-bad-scheme", "blocked_scheme", dlBadScheme.rejectionReason)
    val dlTrav = MonokDeepLinkParserService.parse("https://monok.ui/a/../b")
    assertEq("dl-trav", "path_traversal", dlTrav.rejectionReason)
    val dlCreds = MonokDeepLinkParserService.parse("https://user:pw@monok.ui/x")
    assertEq("dl-creds", "credentials_blocked", dlCreds.rejectionReason)

    // Storage envelope validator (#28)
    val seOk = MonokStorageEnvelopeService.validate("auth.token:v1", "ok", 2000.0, 1000.0)
    assertEq("se-ok", true, seOk.isValid)
    val seBadKey = MonokStorageEnvelopeService.validate("bad/key!", "ok")
    assertEq("se-bad-key", "invalid_key", seBadKey.rejectionReason)
    val seBig = MonokStorageEnvelopeService.validate("big", "123456", maxUtf8Bytes = 4)
    assertEq("se-big", "payload_too_large", seBig.rejectionReason)
    val seExp = MonokStorageEnvelopeService.validate("ttl", "v", 1000.0, 1500.0)
    assertEq("se-exp-flag", true, seExp.isExpired)
    assertEq("se-exp-reason", "expired", seExp.rejectionReason)
    assertEq("se-bad-ttl", "invalid_expiration", MonokStorageEnvelopeService.validate("ttl", "v", Double.NaN, 100.0).rejectionReason)

    // WCAG 2.1 contrast service (#29)
    val cBw = MonokContrastService.contrastRatio("#000000", "#FFFFFF")!!
    assertEq("wcag-bw-ratio", 21.0, cBw.ratio)
    assertEq("wcag-bw-aa", true, cBw.meetsAA)
    assertEq("wcag-bw-aaa", true, cBw.meetsAAA)
    val cLow = MonokContrastService.contrastRatio("#999999", "#AAAAAA")!!
    assertEq("wcag-low-aa", false, cLow.meetsAA)
    assertEq("wcag-pick-dark-bg", "#FFFFFF", MonokContrastService.pickReadableInk("#10131A"))
    assertEq("wcag-pick-light-bg", "#10131A", MonokContrastService.pickReadableInk("#F4F6FA"))

    // Strict ISO date validator (#30 milestone)
    assertEq("date-leap-ok", true, MonokDateFormatService.parseIsoDate("2024-02-29").isValid)
    assertEq("date-nonleap-no", false, MonokDateFormatService.parseIsoDate("2026-02-29").isValid)
    assertEq("date-rollover-no", false, MonokDateFormatService.parseIsoDate("2026-02-31").isValid)
    assertEq("date-day-ok", 26, MonokDateFormatService.parseIsoDate("2026-12-26").day)
    assertEq("date-bucket-today", MonokDayBucket.TODAY, MonokDateFormatService.classifyDayOffset(0))
    assertEq("date-bucket-tmrw", MonokDayBucket.TOMORROW, MonokDateFormatService.classifyDayOffset(1))

    // Privacy mask service (#31)
    assertEq("mask-last4", "•••• 1234", MonokPrivacyMaskService.maskLast4("4242424242421234"))
    assertEq("mask-short-last4", "••••", MonokPrivacyMaskService.maskLast4("1234"))
    assertEq("mask-email", "a***@monok.ui", MonokPrivacyMaskService.maskEmail("alice@monok.ui"))
    assertEq("mask-email-1", "*@monok.ui", MonokPrivacyMaskService.maskEmail("a@monok.ui"))
    assertEq("mask-secret", "sk_••••1234", MonokPrivacyMaskService.maskSecret("sk_live_abcdefgh1234"))
    assertEq("mask-short-secret", "•••••", MonokPrivacyMaskService.maskSecret("short"))

    // Slug & filename sanitizer (#32)
    assertEq("slug-basic", "monok-ui-v2-0", MonokSlugService.slugify("  Monok UI v2.0!  "))
    assertEq("file-sep", "report2026Q4.pdf", MonokSlugService.sanitizeFilename("report:2026/Q4?.pdf"))
    assertEq("file-con", "_CON.txt", MonokSlugService.sanitizeFilename("CON.txt"))
    assertEq("file-nul", "_nul", MonokSlugService.sanitizeFilename("nul"))
    assertEq("file-empty", "export", MonokSlugService.sanitizeFilename("   ...  "))
    assertEq("slug-cap", "abc", MonokSlugService.slugify("abc def", maxLength = 3))

    // CSV formula-safe RFC 4180 serializer (#33)
    assertEq("csv-plain", "plain", MonokCsvEscapeService.escapeCell("plain"))
    assertEq("csv-quote", "\"a,b\"\"c\"", MonokCsvEscapeService.escapeCell("a,b\"c"))
    assertEq("csv-formula-eq", "\"'=SUM(A1:A2)\"", MonokCsvEscapeService.escapeCell("=SUM(A1:A2)"))
    assertEq("csv-formula-tab", "\"'\t=cmd\"", MonokCsvEscapeService.escapeCell("\t=cmd"))
    assertEq("csv-formula-fw", "\"'\uFF1D1+1\"", MonokCsvEscapeService.escapeCell("\uFF1D1+1"))
    assertEq("csv-row", "ok,\"'@evil\",\"a,b\"", MonokCsvEscapeService.serializeRow(listOf("ok", "@evil", "a,b")))

    // Humanized millisecond duration formatter (#34)
    assertEq("dur-zero", "0ms", MonokDurationService.formatMs(0.0))
    assertEq("dur-ms", "420ms", MonokDurationService.formatMs(420.0))
    assertEq("dur-hm", "1h 1m", MonokDurationService.formatMs(3_661_000.0))
    assertEq("dur-3", "1h 1m 1s", MonokDurationService.formatMs(3_661_000.0, maxUnits = 3))
    assertEq("dur-verbose", "1 hr 1 min", MonokDurationService.formatMs(3_661_000.0, compact = false))
    assertEq("dur-nan", "0ms", MonokDurationService.formatMs(Double.NaN))

    // SemVer 2.0.0 precedence (#35 milestone)
    assertEq("sv-pre-lt-rel", -1, MonokSemverService.compare("1.0.0-alpha", "1.0.0"))
    assertEq("sv-num-order", -1, MonokSemverService.compare("1.0.0-alpha.2", "1.0.0-alpha.10"))
    assertEq("sv-num-lt-str", -1, MonokSemverService.compare("1.0.0-1", "1.0.0-alpha"))
    assertEq("sv-build-ignored", 0, MonokSemverService.compare("1.0.0+build.1", "1.0.0+build.2"))
    assertEq("sv-vprefix", 1, MonokSemverService.compare("v2.0.0", "1.9.9"))
    assertEq("sv-invalid", null, MonokSemverService.compare("bad", "1.0.0"))
    assertEq("sv-trail-dash", null, MonokSemverService.parse("1.2.3-"))
    assertEq("sv-trail-plus", null, MonokSemverService.parse("1.2.3+"))
    assertEq("sv-build-empty-mid", null, MonokSemverService.parse("1.2.3+build..1"))
    assertEq("sv-build-empty-end", null, MonokSemverService.parse("1.2.3+build."))
    assertEq("sv-build-empty-start", null, MonokSemverService.parse("1.2.3+.build"))

    // RFC 9110 Retry-After delta-seconds parser (#36)
    assertEq("ra-120", 120, MonokRetryAfterService.parseDeltaSeconds("120"))
    assertEq("ra-zero", 0, MonokRetryAfterService.parseDeltaSeconds("  0 "))
    assertEq("ra-cap", 300, MonokRetryAfterService.parseDeltaSeconds("999999", maxSeconds = 300))
    assertEq("ra-neg", null, MonokRetryAfterService.parseDeltaSeconds("-5"))
    assertEq("ra-bad", null, MonokRetryAfterService.parseDeltaSeconds("12s"))

    // RFC 6901 JSON Pointer & prototype-pollution guard (#37)
    assertEq("jp-escape", "a~1b~0c", MonokJsonPointerService.escapeToken("a/b~c"))
    assertEq("jp-order", "~1", MonokJsonPointerService.unescapeToken("~01"))
    assertEq("jp-parse", listOf("a/b", "c~d"), MonokJsonPointerService.parse("/a~1b/c~0d"))
    assertEq("jp-proto", null, MonokJsonPointerService.parse("/__proto__/x"))
    assertEq("jp-ctor", null, MonokJsonPointerService.parse("/constructor/prototype"))
    assertEq("jp-noslash", null, MonokJsonPointerService.parse("no-slash"))

    // RFC 4648 Base64URL UTF-8 codec (#38)
    val b64 = MonokBase64UrlService.encodeUtf8("Hello, 世界! 👋")
    assertEq("b64-nopad", false, b64.contains("="))
    assertEq("b64-url-plus", false, b64.contains("+"))
    assertEq("b64-url-slash", false, b64.contains("/"))
    assertEq("b64-roundtrip", "Hello, 世界! 👋", MonokBase64UrlService.decodeUtf8(b64))
    assertEq("b64-invalid-len", null, MonokBase64UrlService.decodeUtf8("a"))

    // RFC 9110 HTTP Header & Cache-Control parser (#39)
    assertEq("hh-name-ok", true, MonokHttpHeaderService.isValidHeaderName("X-Request-Id"))
    assertEq("hh-name-space", false, MonokHttpHeaderService.isValidHeaderName("Bad Header"))
    assertEq("hh-val-ok", true, MonokHttpHeaderService.isValidHeaderValue("application/json; charset=utf-8"))
    assertEq("hh-val-crlf", false, MonokHttpHeaderService.isValidHeaderValue("ok\r\nX-Evil: 1"))
    assertEq("hh-cc-300", 300, MonokHttpHeaderService.parseCacheControlMaxAge("public, max-age=300"))
    assertEq("hh-cc-nostore", null, MonokHttpHeaderService.parseCacheControlMaxAge("private, no-store, max-age=60"))
    assertEq("hh-cc-neg", null, MonokHttpHeaderService.parseCacheControlMaxAge("max-age=-5"))

    // RFC 9110 ETag & If-None-Match matcher (#40 milestone)
    assertEq("et-weak", MonokParsedETag("abc123", true), MonokETagService.parse("W/\"abc123\""))
    assertEq("et-strong", MonokParsedETag("abc123", false), MonokETagService.parse("\"abc123\""))
    assertEq("et-lower-w", null, MonokETagService.parse("w/\"abc\""))
    assertEq("et-match-weak", true, MonokETagService.matchesWeak("W/\"v1\"", "\"v1\""))
    assertEq("et-inm-hit", true, MonokETagService.matchesIfNoneMatch("\"x\", W/\"v1\"", "\"v1\""))
    assertEq("et-inm-star", true, MonokETagService.matchesIfNoneMatch("*", "\"v1\""))
    assertEq("et-inm-miss", false, MonokETagService.matchesIfNoneMatch("\"x\", \"y\"", "\"v1\""))

    // RFC 9110 Media Type (MIME) parser & active-content inline guard (#41)
    assertEq(
        "mime-json",
        MonokParsedMimeType("application", "json", "application/json", "utf-8", true),
        MonokMimeService.parse("Application/JSON; charset=\"UTF-8\"")
    )
    assertEq("mime-png-safe", true, MonokMimeService.isSafeInline("image/png"))
    assertEq("mime-pdf-safe", true, MonokMimeService.isSafeInline("application/pdf"))
    assertEq("mime-html-unsafe", false, MonokMimeService.isSafeInline("text/html; charset=utf-8"))
    assertEq("mime-svg-unsafe", false, MonokMimeService.isSafeInline("image/svg+xml"))
    assertEq("mime-xhtml-unsafe", false, MonokMimeService.isSafeInline("application/xhtml+xml"))
    assertEq("mime-js-unsafe", false, MonokMimeService.isSafeInline("text/javascript"))
    assertEq("mime-invalid", null, MonokMimeService.parse("not-a-mime"))
    assertEq("mime-extra-slash", false, MonokMimeService.isSafeInline("bad/type/extra"))

    // RFC 9110 Accept-Language parser & BCP-47 negotiator (#42)
    val alRanges = MonokAcceptLanguageService.parse("fr-CH, fr;q=0.9, en;q=0.8, de;q=0.7, *;q=0.5")
    assertEq("al-first", "fr-ch", alRanges.first().tag)
    assertEq("al-first-q", 1.0, alRanges.first().quality)
    assertEq("al-last", "*", alRanges.last().tag)
    assertEq("al-prefix", "zh-Hans", MonokAcceptLanguageService.negotiate("zh-CN,zh;q=0.9,en;q=0.8", listOf("en", "zh-Hans")))
    assertEq("al-q0-excl", "ar", MonokAcceptLanguageService.negotiate("en;q=0, *;q=0.5", listOf("en", "ar")))
    assertEq("al-q0-all", null, MonokAcceptLanguageService.negotiate("en;q=0, *;q=0", listOf("en")))
    assertEq("al-bad-q", "de", MonokAcceptLanguageService.negotiate("bad;q=1.5, de;q=0.4", listOf("en", "de")))
    assertEq("al-fallback", "en", MonokAcceptLanguageService.negotiate("ja-JP", listOf("en", "fr"), fallback = "en"))

    // W3C Origin triple parser & exact allowlist matcher (#43)
    assertEq("org-https-443", "https://example.com", MonokOriginService.parse("HTTPS://Example.COM:443")?.canonical)
    assertEq("org-http-80", "http://localhost", MonokOriginService.parse("http://localhost:80")?.canonical)
    assertEq("org-ipv6", "https://[::1]:8443", MonokOriginService.parse("https://[::1]:8443")?.canonical)
    assertEq("org-null", null, MonokOriginService.parse("null"))
    assertEq("org-cred", null, MonokOriginService.parse("https://user:pass@example.com"))
    assertEq("org-path", null, MonokOriginService.parse("https://example.com/path"))
    assertEq("org-allow", true, MonokOriginService.isAllowed("https://app.example.com:443", listOf("https://app.example.com")))
    assertEq("org-spoof", false, MonokOriginService.isAllowed("https://app.example.com.evil.test", listOf("https://app.example.com")))

    // W3C CSP Level 3 directive parser & strict-safety auditor (#44)
    assertEq("csp-strict", true, MonokCspPolicyService.isStrictSafe("default-src 'self'; script-src 'nonce-abc123' 'strict-dynamic'"))
    val cspFindings = MonokCspPolicyService.auditFindings("default-src 'self'; script-src 'unsafe-inline' 'unsafe-eval' * data:; default-src 'none'")
    assertEq("csp-inline", true, "unsafe-inline-script" in cspFindings)
    assertEq("csp-eval", true, "unsafe-eval-script" in cspFindings)
    assertEq("csp-wild", true, "wildcard-script" in cspFindings)
    assertEq("csp-data", true, "data-script" in cspFindings)
    assertEq("csp-dup", true, "duplicate-directive" in cspFindings)
    assertEq("csp-no-default", false, MonokCspPolicyService.isStrictSafe("script-src 'self'"))
    assertEq("csp-crlf", false, MonokCspPolicyService.isStrictSafe("default-src 'self'\r\nX-Evil: 1"))

    // RFC 9110 single byte-range parser (#45 milestone)
    assertEq("rng-0-99", "bytes 0-99/1000", MonokRangeHeaderService.parse("bytes=0-99", 1000L)?.contentRange)
    assertEq("rng-len", 100L, MonokRangeHeaderService.parse("bytes=0-99", 1000L)?.length)
    assertEq("rng-open", "bytes 900-999/1000", MonokRangeHeaderService.parse("bytes=900-", 1000L)?.contentRange)
    assertEq("rng-suffix", "bytes 750-999/1000", MonokRangeHeaderService.parse("bytes=-250", 1000L)?.contentRange)
    assertEq("rng-clamp", 999L, MonokRangeHeaderService.parse("bytes=0-5000", 1000L)?.end)
    assertEq("rng-invert", null, MonokRangeHeaderService.parse("bytes=500-100", 1000L))
    assertEq("rng-oob", null, MonokRangeHeaderService.parse("bytes=1000-1200", 1000L))
    assertEq("rng-unit", null, MonokRangeHeaderService.parse("items=0-5", 1000L))

    // RFC 8288 Web Linking (Link:) header parser (#46)
    val linkHdr = "<https://api.example.com/items?page=2>; rel=\"next\"; title=\"Page 2, Next\", <https://api.example.com/items?page=5>; rel=\"last\""
    val links = MonokLinkHeaderService.parse(linkHdr)
    assertEq("lnk-count", 2, links.size)
    assertEq("lnk-title", "Page 2, Next", links[0].title)
    assertEq("lnk-next", "https://api.example.com/items?page=2", MonokLinkHeaderService.nextPageUrl(linkHdr))
    assertEq("lnk-js", true, MonokLinkHeaderService.parse("<javascript:alert(1)>; rel=\"next\"").isEmpty())
    assertEq("lnk-crlf", true, MonokLinkHeaderService.parse("<https://a.test>; rel=\"next\"\r\nX-Evil: 1").isEmpty())

    // RFC 9110 Accept-Encoding negotiator (#47)
    assertEq("enc-br", "br", MonokEncodingService.negotiate("gzip;q=0.8, br;q=1.0", listOf("gzip", "br", "identity")))
    assertEq("enc-excl", "gzip", MonokEncodingService.negotiate("br;q=0, gzip;q=0.5", listOf("br", "gzip", "identity")))
    assertEq("enc-none", null, MonokEncodingService.negotiate("*;q=0", listOf("br", "gzip", "identity")))
    assertEq("enc-empty", "identity", MonokEncodingService.negotiate("", listOf("br", "gzip", "identity")))
    assertEq("enc-crlf", null, MonokEncodingService.negotiate("br\r\nX-Evil: 1", listOf("br", "identity")))

    // RFC 6797 Strict-Transport-Security parser & preload guard (#48)
    assertEq("hsts-ok", true, MonokHstsService.isPreloadEligible("max-age=31536000; includeSubDomains; preload"))
    assertEq("hsts-quoted", true, MonokHstsService.isPreloadEligible("max-age=\"63072000\"; includeSubDomains; preload"))
    assertEq("hsts-short", false, MonokHstsService.isPreloadEligible("max-age=3600; includeSubDomains; preload"))
    assertEq("hsts-dup", null, MonokHstsService.parse("max-age=31536000; max-age=100"))
    assertEq("hsts-crlf", null, MonokHstsService.parse("max-age=31536000\r\nX-Evil: 1"))

    // RFC 9110 Vary header parser & merger (#49)
    assertEq("vary-dedup", listOf("accept-encoding", "origin"), MonokVaryService.parse("Accept-Encoding, origin, Origin"))
    assertEq("vary-star", listOf("*"), MonokVaryService.parse("Origin, *"))
    assertEq("vary-merge", "accept-encoding, origin, accept-language", MonokVaryService.merge("Accept-Encoding, Origin", "origin, Accept-Language"))
    assertEq("vary-merge-star", "*", MonokVaryService.merge("Origin", "*"))
    assertEq("vary-crlf", null, MonokVaryService.parse("Origin\r\nX-Evil: 1"))

    // RFC 9110 HTTP status classifier (#50 milestone)
    assertEq("http-200", "2xx", MonokHttpStatusService.statusClass(200))
    assertEq("http-503", "5xx", MonokHttpStatusService.statusClass(503))
    assertEq("http-99", null, MonokHttpStatusService.statusClass(99))
    assertEq("http-429-retry", true, MonokHttpStatusService.isRetryable(429))
    assertEq("http-404-noretry", false, MonokHttpStatusService.isRetryable(404))

    println("KOTLIN_JVM_RUNTIME_TESTS_PASSED=307")
}
