import XCTest
@testable import MonokNativeCore

final class MonokNativeCoreTests: XCTestCase {
    func testThemePayloadHexParsing() {
        let rgba = MonokThemePayload.parseHexRGBA("#0062D6")
        XCTAssertNotNil(rgba)
        XCTAssertEqual(rgba?.r ?? 0, 0.0, accuracy: 0.01)
        XCTAssertEqual(rgba?.g ?? 0, 98.0 / 255.0, accuracy: 0.01)
        XCTAssertEqual(rgba?.b ?? 0, 214.0 / 255.0, accuracy: 0.01)
        XCTAssertEqual(rgba?.a ?? 0, 1.0, accuracy: 0.001)

        let shortRgb = MonokThemePayload.parseHexRGBA("#FFF")
        XCTAssertNotNil(shortRgb)
        XCTAssertEqual(shortRgb?.r ?? 0, 1.0, accuracy: 0.001)

        let withAlpha = MonokThemePayload.parseHexRGBA("#11131880")
        XCTAssertNotNil(withAlpha)
        XCTAssertEqual(withAlpha?.a ?? 0, 128.0 / 255.0, accuracy: 0.01)

        XCTAssertNil(MonokThemePayload.parseHexRGBA("invalid"))
        XCTAssertNil(MonokThemePayload.parseHexRGBA("#12"))
    }

    func testThemePayloadCodableAndDictionaryRoundTrip() throws {
        let payload = MonokThemePayload(
            mode: "light",
            isDark: false,
            canvas: "#F2F3F7",
            surface: "#FFFFFF",
            fgPrimary: "#111318",
            fgSecondary: "#5D6472",
            actionBackground: "#0062D6",
            actionForeground: "#FFFFFF",
            destructive: "#C4341E",
            radiusCard: 22
        )
        let encoded = try JSONEncoder().encode(payload)
        let decoded = try JSONDecoder().decode(MonokThemePayload.self, from: encoded)
        XCTAssertEqual(decoded, payload)

        let fromDict = MonokThemePayload.decode(from: payload.toDictionary())
        XCTAssertEqual(fromDict, payload)
    }

    func testActionSheetRequestPreservesPresentationIdAndDismissFlag() {
        let item = ActionSheetItem(id: "archive", label: "Archive", style: .default, disabled: false)
        let request = ActionSheetRequest(
            presentationId: "sheet-42",
            title: "Actions",
            message: "Choose one",
            items: [item],
            allowInteractiveDismiss: false
        )
        XCTAssertEqual(request.presentationId, "sheet-42")
        XCTAssertFalse(request.allowInteractiveDismiss)
        XCTAssertEqual(request.items.count, 1)
    }

    func testDismissIgnoresStalePresentationId() {
        let service = MonokActionSheetService()
        XCTAssertNil(service.currentPresentationId())
        service.dismiss(presentationId: "non-existent", reason: .programmatic)
        XCTAssertNil(service.currentPresentationId())
    }

    func testAlertRequestCodableAndDurationClamp() throws {
        let req = AlertRequest(
            presentationId: "alert-7",
            title: "Delete component?",
            message: "This removes local manifest references.",
            confirmLabel: "Delete",
            cancelLabel: "Cancel",
            destructive: true
        )
        let decoded = try JSONDecoder().decode(AlertRequest.self, from: JSONEncoder().encode(req))
        XCTAssertEqual(decoded, req)
        XCTAssertTrue(decoded.destructive)

        let msg = NativeToastMessage(id: "t1", text: "Saved", tone: .success, durationMs: 10)
        XCTAssertEqual(msg.durationMs, 500)
    }

    func testToastQueueBoundsAndDismiss() {
        let queue = MonokToastQueue(maxVisible: 2)
        _ = queue.enqueue(NativeToastMessage(id: "1", text: "First"))
        _ = queue.enqueue(NativeToastMessage(id: "2", text: "Second"))
        let snap = queue.enqueue(NativeToastMessage(id: "3", text: "Third"))
        XCTAssertEqual(snap.map { $0.id }, ["3", "2"])

        let afterDismiss = queue.dismiss(id: "3")
        XCTAssertEqual(afterDismiss.map { $0.id }, ["2"])
    }

    func testDatePickerIsoValidationAndClamping() throws {
        XCTAssertEqual(
            MonokDatePickerService.parseIsoDate("2024-02-29"),
            DatePickerParts(year: 2024, month: 2, day: 29)
        )
        XCTAssertNil(MonokDatePickerService.parseIsoDate("2026-02-29")) // not leap year
        XCTAssertNil(MonokDatePickerService.parseIsoDate("2026-13-01"))
        XCTAssertEqual(
            MonokDatePickerService.clampIsoDate(
                valueIso: "2026-11-01",
                minIso: "2026-12-01",
                maxIso: "2026-12-31"
            ),
            "2026-12-01"
        )
        XCTAssertEqual(
            MonokDatePickerService.clampIsoDate(
                valueIso: "2027-01-10",
                minIso: "2026-12-01",
                maxIso: "2026-12-31"
            ),
            "2026-12-31"
        )

        let req = DatePickerRequest(
            presentationId: "dp-1",
            mode: .date,
            valueIso: "2026-12-26",
            minIso: "2026-12-01",
            maxIso: "2026-12-31",
            title: "Select date"
        )
        let decoded = try JSONDecoder().decode(DatePickerRequest.self, from: JSONEncoder().encode(req))
        XCTAssertEqual(decoded, req)
    }

    func testMediaPreviewAndWheelPickerNormalization() {
        XCTAssertTrue(MonokMediaPreviewService.isAllowedMediaUrl("https://monok.ui/a.png"))
        XCTAssertFalse(MonokMediaPreviewService.isAllowedMediaUrl("javascript:alert(1)"))
        XCTAssertEqual(MonokMediaPreviewService.clampIndex(9, count: 3), 2)
        XCTAssertEqual(MonokMediaPreviewService.clampIndex(-2, count: 3), 0)

        let cols = [
            [WheelPickerOption(value: "a", label: "A"), WheelPickerOption(value: "b", label: "B")],
            [WheelPickerOption(value: "1", label: "1")],
        ]
        XCTAssertEqual(MonokWheelPickerService.normalizeIndices([99, -5], columns: cols), [1, 0])
    }

    func testDatePickerModeFormatting() throws {
        XCTAssertEqual(MonokDatePickerService.dateFormat(for: .date), "yyyy-MM-dd")
        XCTAssertEqual(MonokDatePickerService.dateFormat(for: .time), "HH:mm")
        XCTAssertEqual(MonokDatePickerService.dateFormat(for: .datetime), "yyyy-MM-dd'T'HH:mm")

        let utc = TimeZone(secondsFromGMT: 0)!
        let dtFormatter = MonokDatePickerService.makeFormatter(for: .datetime, timeZone: utc)
        let sample = try XCTUnwrap(dtFormatter.date(from: "2026-12-26T14:30"))
        XCTAssertEqual(
            MonokDatePickerService.formatOutput(date: sample, mode: .time, minIso: nil, maxIso: nil, timeZone: utc),
            "14:30"
        )
        XCTAssertEqual(
            MonokDatePickerService.formatOutput(date: sample, mode: .datetime, minIso: nil, maxIso: nil, timeZone: utc),
            "2026-12-26T14:30"
        )
        XCTAssertEqual(
            MonokDatePickerService.formatOutput(date: sample, mode: .date, minIso: "2026-12-28", maxIso: nil, timeZone: utc),
            "2026-12-28"
        )
    }

    func testShareRequestValidationBlocksUnsafeSchemes() throws {
        let valid = ShareRequest(
            presentationId: "sh-1",
            title: "Monok UI",
            text: "Check out Sculpted Solid",
            url: "https://monok.ui/marketplace"
        )
        XCTAssertTrue(valid.hasValidPayload)
        XCTAssertEqual(valid.validatedURL()?.host, "monok.ui")

        let unsafe = ShareRequest(presentationId: "sh-2", url: "javascript:alert(1)")
        XCTAssertNil(unsafe.validatedURL())
        XCTAssertFalse(unsafe.hasValidPayload)

        let empty = ShareRequest(presentationId: "sh-3", text: "   ", url: "file:///etc/passwd")
        XCTAssertFalse(empty.hasValidPayload)

        let decoded = try JSONDecoder().decode(ShareRequest.self, from: JSONEncoder().encode(valid))
        XCTAssertEqual(decoded, valid)
    }

    func testClipboardValidationGuardsSensitiveAndLimits() throws {
        let normal = ClipboardWriteRequest(text: "Hello Monok", isSensitive: false)
        let normalRes = MonokClipboardService.validateWrite(normal)
        XCTAssertEqual(normalRes.outcome, .ok)
        XCTAssertEqual(normalRes.byteLength, 11)
        XCTAssertFalse(normalRes.localOnlyApplied)
        XCTAssertFalse(normalRes.expirationApplied)

        let secret = ClipboardWriteRequest(text: "otp-984210", isSensitive: true, expiresInSeconds: 120)
        let secretRes = MonokClipboardService.validateWrite(secret)
        XCTAssertEqual(secretRes.outcome, .ok)
        XCTAssertTrue(secretRes.localOnlyApplied)
        XCTAssertTrue(secretRes.expirationApplied)

        let emptyRes = MonokClipboardService.validateWrite(ClipboardWriteRequest(text: ""))
        XCTAssertEqual(emptyRes.outcome, .empty)

        let oversized = ClipboardWriteRequest(text: "123456", maxUtf8Bytes: 4)
        XCTAssertEqual(MonokClipboardService.validateWrite(oversized).outcome, .payloadTooLarge)

        let badTtl = ClipboardWriteRequest(text: "abc", expiresInSeconds: -5)
        XCTAssertEqual(MonokClipboardService.validateWrite(badTtl).outcome, .invalidExpiration)

        let nanTtl = ClipboardWriteRequest(text: "abc", expiresInSeconds: Double.nan)
        XCTAssertEqual(MonokClipboardService.validateWrite(nanTtl).outcome, .invalidExpiration)

        let hugeTtl = ClipboardWriteRequest(text: "abc", expiresInSeconds: 999_999)
        XCTAssertEqual(MonokClipboardService.validateWrite(hugeTtl).outcome, .invalidExpiration)

        let decoded = try JSONDecoder().decode(ClipboardWriteRequest.self, from: JSONEncoder().encode(secret))
        XCTAssertEqual(decoded, secret)
    }

    func testBiometricErrorMappingAndRequestValidation() throws {
        XCTAssertEqual(MonokBiometricService.mapLAErrorCode(-2), .userCancel)
        XCTAssertEqual(MonokBiometricService.mapLAErrorCode(-3), .userFallback)
        XCTAssertEqual(MonokBiometricService.mapLAErrorCode(-5), .passcodeNotSet)
        XCTAssertEqual(MonokBiometricService.mapLAErrorCode(-6), .noHardware)
        XCTAssertEqual(MonokBiometricService.mapLAErrorCode(-7), .notEnrolled)
        XCTAssertEqual(MonokBiometricService.mapLAErrorCode(-8), .lockout)
        XCTAssertEqual(MonokBiometricService.mapLAErrorCode(-999), .unavailable)

        let bad = BiometricAuthRequest(presentationId: "bio-1", reason: "   ")
        XCTAssertFalse(bad.isValid)
        XCTAssertEqual(MonokBiometricService.validateRequest(bad)?.outcome, .invalidRequest)

        let good = BiometricAuthRequest(presentationId: "bio-2", reason: "Unlock workspace")
        XCTAssertTrue(good.isValid)
        XCTAssertNil(MonokBiometricService.validateRequest(good))

        let res = BiometricAuthResult(presentationId: "bio-2", success: false, outcome: .lockout)
        XCTAssertFalse(res.shouldRetry)

        let decoded = try JSONDecoder().decode(BiometricAuthRequest.self, from: JSONEncoder().encode(good))
        XCTAssertEqual(decoded, good)
    }

    func testLinkingServiceEnforcesHttpsAllowlistAndBlocksSpoofs() {
        XCTAssertEqual(
            MonokLinkingService.validateUrl(OpenUrlRequest(url: "https://docs.monok.ui/guide", allowedDomains: ["*.monok.ui"])).outcome,
            .opened
        )
        XCTAssertEqual(
            MonokLinkingService.validateUrl(OpenUrlRequest(url: "https://evil-monok.ui/phish", allowedDomains: ["*.monok.ui"])).outcome,
            .blockedHost
        )
        XCTAssertEqual(
            MonokLinkingService.validateUrl(OpenUrlRequest(url: "http://monok.ui")).outcome,
            .blockedScheme
        )
        XCTAssertEqual(
            MonokLinkingService.validateUrl(OpenUrlRequest(url: "javascript:alert(1)")).outcome,
            .blockedScheme
        )
        XCTAssertEqual(
            MonokLinkingService.validateUrl(OpenUrlRequest(url: "https://user:pass@monok.ui")).outcome,
            .invalidUrl
        )
        XCTAssertEqual(
            MonokLinkingService.validateUrl(OpenUrlRequest(url: "mailto:hi@monok.ui", allowMailtoTel: true)).outcome,
            .opened
        )
    }

    func testNetworkClassificationDistinguishesOfflineUnvalidatedAndMetered() {
        let offline = MonokNetworkService.classify(
            isSatisfied: false,
            isValidated: false,
            transport: .wifi,
            isExpensive: true,
            isConstrained: true
        )
        XCTAssertEqual(offline.reachability, .offline)
        XCTAssertEqual(offline.transport, .none)
        XCTAssertFalse(offline.isExpensive)
        XCTAssertTrue(offline.shouldDegradeMedia)

        let captive = MonokNetworkService.classify(
            isSatisfied: true,
            isValidated: false,
            transport: .wifi,
            isExpensive: false,
            isConstrained: false
        )
        XCTAssertEqual(captive.reachability, .unvalidated)
        XCTAssertTrue(captive.shouldDegradeMedia)

        let cell = MonokNetworkService.classify(
            isSatisfied: true,
            isValidated: true,
            transport: .cellular,
            isExpensive: true,
            isConstrained: true
        )
        XCTAssertEqual(cell.reachability, .online)
        XCTAssertTrue(cell.shouldDegradeMedia)

        let wifi = MonokNetworkService.classify(
            isSatisfied: true,
            isValidated: true,
            transport: .wifi,
            isExpensive: false,
            isConstrained: false
        )
        XCTAssertFalse(wifi.shouldDegradeMedia)
    }

    func testKeepAwakeRefCountedTagLeasesPreventPrematureRelease() {
        final class TransitionRecorder: @unchecked Sendable {
            private let lock = NSLock()
            private var storage: [Bool] = []
            func append(_ value: Bool) {
                lock.lock()
                defer { lock.unlock() }
                storage.append(value)
            }
            var values: [Bool] {
                lock.lock()
                defer { lock.unlock() }
                return storage
            }
        }
        let recorder = TransitionRecorder()
        let service = MonokKeepAwakeService { active in
            recorder.append(active)
        }
        XCTAssertFalse(service.isActive())
        let first = service.activate(tag: "  video  ")
        XCTAssertTrue(first.isActive)
        XCTAssertEqual(first.activeTags, ["video"])
        XCTAssertEqual(recorder.values, [true])

        // Duplicate activate is idempotent and emits no redundant transition.
        let dup = service.activate(tag: "video")
        XCTAssertEqual(dup.activeTags, ["video"])
        XCTAssertEqual(recorder.values, [true])

        // Second screen lease keeps device awake even after first releases.
        let second = service.activate(tag: "   ")
        XCTAssertEqual(second.activeTags, ["default", "video"])
        XCTAssertEqual(recorder.values, [true])

        let afterUnknown = service.deactivate(tag: "missing")
        XCTAssertTrue(afterUnknown.isActive)
        XCTAssertEqual(recorder.values, [true])

        let afterVideo = service.deactivate(tag: "video")
        XCTAssertTrue(afterVideo.isActive)
        XCTAssertEqual(afterVideo.activeTags, ["default"])
        XCTAssertEqual(recorder.values, [true])

        let afterDefault = service.deactivate(tag: nil)
        XCTAssertFalse(afterDefault.isActive)
        XCTAssertEqual(afterDefault.activeTags, [])
        XCTAssertEqual(recorder.values, [true, false])

        service.activate(tag: "qr")
        service.activate(tag: "nav")
        let cleared = service.releaseAll()
        XCTAssertFalse(cleared.isActive)
        XCTAssertEqual(cleared.activeTags, [])
        XCTAssertEqual(recorder.values, [true, false, true, false])
    }

    func testOrientationServiceParsesSemanticLocksAndTracksState() {
        XCTAssertEqual(MonokOrientationService.parseLock("  PORTRAIT "), .portrait)
        XCTAssertEqual(MonokOrientationService.parseLock("landscape_left"), .landscapeLeft)
        XCTAssertEqual(MonokOrientationService.parseLock("invalid"), .unlocked)
        XCTAssertTrue(OrientationLock.portrait.isPortraitLocked)
        XCTAssertTrue(OrientationLock.landscapeRight.isLandscapeLocked)
        XCTAssertFalse(OrientationLock.unlocked.isPortraitLocked)

        let svc = MonokOrientationService { lock in
            return lock == .landscape
        }
        let locked = svc.setLock(.landscape)
        XCTAssertEqual(locked.lock, .landscape)
        XCTAssertTrue(locked.preferenceOnly)
        XCTAssertEqual(svc.snapshot().lock, .landscape)
        let unlocked = svc.unlock()
        XCTAssertEqual(unlocked.lock, .unlocked)
        XCTAssertFalse(unlocked.preferenceOnly)
    }

    func testDeviceStateServiceClassifiesPowerAndThermalFallbacks() {
        let normal = MonokDeviceStateService.classify(isLowPowerMode: false, thermalLevel: .nominal)
        XCTAssertFalse(normal.shouldThrottleMotion)
        XCTAssertFalse(normal.shouldDisableOpticalBlur)

        let fair = MonokDeviceStateService.classify(isLowPowerMode: false, thermalLevel: .fair)
        XCTAssertFalse(fair.shouldDisableOpticalBlur)

        let lowPower = MonokDeviceStateService.classify(isLowPowerMode: true, thermalLevel: .nominal)
        XCTAssertTrue(lowPower.shouldThrottleMotion)
        XCTAssertTrue(lowPower.shouldDisableOpticalBlur)

        let serious = MonokDeviceStateService.classify(isLowPowerMode: false, thermalLevel: .serious)
        XCTAssertTrue(serious.shouldThrottleMotion)
        XCTAssertTrue(serious.shouldDisableOpticalBlur)
    }

    func testBrightnessServiceClampsAndPreservesOriginalBaselineAcrossBoosts() {
        final class BrightnessBox: @unchecked Sendable {
            private let lock = NSLock()
            var value: Double = 0.35
            var writes: [Double] = []
            func read() -> Double { lock.lock(); defer { lock.unlock() }; return value }
            func write(_ next: Double) { lock.lock(); value = next; writes.append(next); lock.unlock() }
        }
        let box = BrightnessBox()
        let svc = MonokBrightnessService(readSystemLevel: { box.read() }, writeSystemLevel: { box.write($0) })

        XCTAssertNil(MonokBrightnessService.clampLevel(Double.nan))
        XCTAssertEqual(MonokBrightnessService.clampLevel(1.8), 1.0)
        XCTAssertEqual(MonokBrightnessService.clampLevel(-0.4), 0.0)

        let boost1 = svc.saveAndSet(level: 1.0)
        XCTAssertTrue(boost1.isOverridden)
        XCTAssertEqual(boost1.savedLevel, 0.35)
        XCTAssertEqual(boost1.currentLevel, 1.0)

        // Repeated saveAndSet keeps original baseline 0.35!
        let boost2 = svc.saveAndSet(level: 0.8)
        XCTAssertEqual(boost2.savedLevel, 0.35)
        XCTAssertEqual(boost2.currentLevel, 0.8)

        let restored = svc.restore()
        XCTAssertFalse(restored.isOverridden)
        XCTAssertEqual(restored.currentLevel, 0.35)
        XCTAssertEqual(box.writes, [1.0, 0.8, 0.35])
    }

    func testLocaleServiceDetectsRtlTagsAndNormalizesLocale() {
        XCTAssertTrue(MonokLocaleService.isRtlLanguageCode("ar-SA"))
        XCTAssertTrue(MonokLocaleService.isRtlLanguageCode("he_IL"))
        XCTAssertTrue(MonokLocaleService.isRtlLanguageCode("fa"))
        XCTAssertFalse(MonokLocaleService.isRtlLanguageCode("zh-CN"))
        XCTAssertFalse(MonokLocaleService.isRtlLanguageCode("en-US"))
        XCTAssertEqual(MonokLocaleService.normalizeTag("  zh_CN "), "zh-CN")
        XCTAssertEqual(MonokLocaleService.normalizeTag(""), "en-US")

        let arSnap = MonokLocaleService.shared.currentSnapshot(locale: Locale(identifier: "ar_SA"))
        XCTAssertTrue(arSnap.isRTL)
        XCTAssertEqual(arSnap.languageCode, "ar")
    }

    func testScreenSecurityServiceUsesRefCountedTagLeases() {
        final class BoolRecorder: @unchecked Sendable {
            private let lock = NSLock()
            private var storage: [Bool] = []
            func append(_ v: Bool) { lock.lock(); storage.append(v); lock.unlock() }
            var values: [Bool] { lock.lock(); defer { lock.unlock() }; return storage }
        }
        let rec = BoolRecorder()
        let svc = MonokScreenSecurityService(applyProtection: { rec.append($0) }, readCaptured: { true })

        let s1 = svc.enable(tag: "otp")
        XCTAssertTrue(s1.isProtected)
        XCTAssertTrue(s1.isScreenCaptured)
        svc.enable(tag: "api-key")
        let s2 = svc.disable(tag: "otp")
        XCTAssertTrue(s2.isProtected)
        XCTAssertEqual(s2.activeTags, ["api-key"])
        let cleared = svc.releaseAll()
        XCTAssertFalse(cleared.isProtected)
        XCTAssertEqual(rec.values, [true, false])
    }

    func testAppMetaServiceParsesSemverAndInfersChannel() {
        XCTAssertEqual(MonokAppMetaService.compareSemver("v1.2.3", "1.2.3"), 0)
        XCTAssertEqual(MonokAppMetaService.compareSemver("1.2.0", "1.10.0"), -1)
        XCTAssertEqual(MonokAppMetaService.compareSemver("2.0.0-beta.1", "1.9.9"), 1)
        XCTAssertEqual(MonokAppMetaService.inferChannel(isDebug: true, receiptLastPathComponent: "receipt"), .debug)
        XCTAssertEqual(MonokAppMetaService.inferChannel(isDebug: false, receiptLastPathComponent: "sandboxReceipt"), .testflight)
        XCTAssertEqual(MonokAppMetaService.inferChannel(isDebug: false, receiptLastPathComponent: "receipt"), .appstore)
        XCTAssertEqual(MonokAppMetaService.inferChannel(isDebug: false, receiptLastPathComponent: nil), .unknown)

        let snap = MonokAppMetaService.shared.currentSnapshot()
        XCTAssertFalse(snap.appVersion.isEmpty)
        XCTAssertFalse(snap.bundleId.isEmpty)
    }

    func testBatteryServiceClassifiesLevelAndLowBatteryThreshold() {
        XCTAssertNil(MonokBatteryService.normalizeFraction(-1.0))
        XCTAssertNil(MonokBatteryService.normalizeFraction(Double.nan))
        XCTAssertEqual(MonokBatteryService.normalizeFraction(0.18), 18)
        XCTAssertEqual(MonokBatteryService.normalizeFraction(1.4), 100)

        let lowUnplugged = MonokBatteryService.classify(levelFraction: 0.15, state: .unplugged)
        XCTAssertTrue(lowUnplugged.isLowBattery)
        XCTAssertFalse(lowUnplugged.isCharging)

        let lowCharging = MonokBatteryService.classify(levelFraction: 0.15, state: .charging)
        XCTAssertFalse(lowCharging.isLowBattery)
        XCTAssertTrue(lowCharging.isCharging)

        let unknown = MonokBatteryService.classify(levelFraction: -1.0, state: .unknown)
        XCTAssertNil(unknown.levelPercent)
        XCTAssertFalse(unknown.isLowBattery)
    }

    func testCryptoServiceComputesSha256AndRandomHex() {
        XCTAssertEqual(
            MonokCryptoService.sha256Hex("hello"),
            "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
        )
        XCTAssertEqual(MonokCryptoService.randomUuid().count, 36)
        XCTAssertEqual(MonokCryptoService.randomHexBytes(count: 16).count, 32)
        XCTAssertEqual(MonokCryptoService.randomHexBytes(count: 0).count, 2)
        XCTAssertEqual(MonokCryptoService.randomHexBytes(count: 999).count, 512)
    }

    func testDeviceInfoServiceClassifiesFormFactor() {
        XCTAssertEqual(MonokDeviceInfoService.classifyFormFactor(idiomName: "phone"), .phone)
        XCTAssertEqual(MonokDeviceInfoService.classifyFormFactor(idiomName: "pad"), .tablet)
        XCTAssertEqual(MonokDeviceInfoService.classifyFormFactor(idiomName: "mac"), .desktop)
        XCTAssertEqual(MonokDeviceInfoService.classifyFormFactor(idiomName: "tv"), .tv)
        XCTAssertEqual(MonokDeviceInfoService.classifyFormFactor(idiomName: "other"), .unknown)
        let snap = MonokDeviceInfoService.shared.currentSnapshot()
        XCTAssertEqual(snap.brand, "Apple")
        XCTAssertFalse(snap.osVersion.isEmpty)
    }

    func testAccessibilityServiceClassifiesPreferencesAndLargeText() {
        let normal = MonokAccessibilityService.classify(
            screenReader: false,
            reduceMotion: false,
            boldText: false,
            fontScale: 1.0
        )
        XCTAssertFalse(normal.prefersLargeText)

        let large = MonokAccessibilityService.classify(
            screenReader: true,
            reduceMotion: true,
            boldText: true,
            fontScale: 1.4
        )
        XCTAssertTrue(large.prefersLargeText)
        XCTAssertTrue(large.screenReaderEnabled)
        XCTAssertTrue(large.reduceMotionEnabled)

        let badScale = MonokAccessibilityService.classify(
            screenReader: false,
            reduceMotion: false,
            boldText: false,
            fontScale: Double.nan
        )
        XCTAssertEqual(badScale.fontScale, 1.0)
    }

    func testKeyboardServiceClampsAndTracksVisibility() {
        let hidden = MonokKeyboardService.normalize(heightPx: 0, animationDurationMs: 250)
        XCTAssertFalse(hidden.isVisible)
        XCTAssertEqual(hidden.heightPx, 0)

        let bad = MonokKeyboardService.normalize(heightPx: Double.nan, animationDurationMs: 2500)
        XCTAssertFalse(bad.isVisible)
        XCTAssertEqual(bad.heightPx, 0)
        XCTAssertEqual(bad.animationDurationMs, 1000)

        let neg = MonokKeyboardService.normalize(heightPx: -42, animationDurationMs: -10)
        XCTAssertFalse(neg.isVisible)
        XCTAssertEqual(neg.heightPx, 0)
        XCTAssertEqual(neg.animationDurationMs, 0)

        let svc = MonokKeyboardService()
        let shown = svc.update(heightPx: 318.5, animationDurationMs: 280)
        XCTAssertTrue(shown.isVisible)
        XCTAssertEqual(svc.snapshot(), shown)
    }

    func testPermissionStatusServiceNormalizesReadOnlyStates() {
        XCTAssertEqual(MonokPermissionStatusService.parseCapability(" CAMERA "), .camera)
        XCTAssertNil(MonokPermissionStatusService.parseCapability("bluetooth"))

        let ask = MonokPermissionStatusService.normalize(capability: .camera, rawCode: 0)
        XCTAssertEqual(ask.state, .notDetermined)
        XCTAssertTrue(ask.canRequestPrompt)
        XCTAssertFalse(ask.shouldOpenSettings)

        let denied = MonokPermissionStatusService.normalize(capability: .notifications, rawCode: 2)
        XCTAssertEqual(denied.state, .denied)
        XCTAssertFalse(denied.canRequestPrompt)
        XCTAssertTrue(denied.shouldOpenSettings)

        let limited = MonokPermissionStatusService.normalize(capability: .photos, rawCode: 4)
        XCTAssertEqual(limited.state, .limited)
        XCTAssertFalse(limited.shouldOpenSettings)

        let granted = MonokPermissionStatusService.normalize(capability: .microphone, rawCode: 3)
        XCTAssertEqual(granted.state, .granted)
        XCTAssertEqual(MonokPermissionStatusService.shared.status(for: .contacts).state, .unavailable)
    }

    func testDeepLinkParserServiceValidatesSchemesCredentialsAndTraversal() {
        let ok = MonokDeepLinkParserService.parse(rawUrl: "monok://app/settings/security?tab=keys&ref=email")
        XCTAssertTrue(ok.isValid)
        XCTAssertEqual(ok.scheme, "monok")
        XCTAssertEqual(ok.host, "app")
        XCTAssertEqual(ok.path, "/settings/security")
        XCTAssertEqual(ok.query["tab"], "keys")

        let blocked = MonokDeepLinkParserService.parse(rawUrl: "javascript:alert(1)")
        XCTAssertFalse(blocked.isValid)
        XCTAssertEqual(blocked.rejectionReason, "blocked_scheme")

        let trav = MonokDeepLinkParserService.parse(rawUrl: "https://monok.ui/docs/../../etc/passwd")
        XCTAssertFalse(trav.isValid)
        XCTAssertEqual(trav.rejectionReason, "path_traversal")

        let creds = MonokDeepLinkParserService.parse(rawUrl: "https://user:pass@monok.ui/app")
        XCTAssertFalse(creds.isValid)
        XCTAssertEqual(creds.rejectionReason, "credentials_blocked")
    }

    func testStorageEnvelopeServiceValidatesKeysBytesAndTtl() {
        let ok = MonokStorageEnvelopeService.validate(
            key: "auth.token:v1",
            payload: "{\"ok\":true}",
            expiresAtEpochMs: 2_000,
            nowEpochMs: 1_000
        )
        XCTAssertTrue(ok.isValid)
        XCTAssertFalse(ok.isExpired)

        let badKey = MonokStorageEnvelopeService.validate(key: "bad/key!", payload: "hi")
        XCTAssertFalse(badKey.isValid)
        XCTAssertEqual(badKey.rejectionReason, "invalid_key")

        let big = MonokStorageEnvelopeService.validate(key: "big", payload: "123456", maxUtf8Bytes: 4)
        XCTAssertFalse(big.isValid)
        XCTAssertEqual(big.rejectionReason, "payload_too_large")

        let expired = MonokStorageEnvelopeService.validate(
            key: "cache",
            payload: "v",
            expiresAtEpochMs: 1_000,
            nowEpochMs: 1_500
        )
        XCTAssertFalse(expired.isValid)
        XCTAssertTrue(expired.isExpired)
        XCTAssertEqual(expired.rejectionReason, "expired")
    }

    func testContrastServiceComputesWcagRatioAndPicksReadableInk() {
        let bw = MonokContrastService.contrastRatio(fgHex: "#000000", bgHex: "#FFFFFF")
        XCTAssertEqual(bw?.ratio, 21.0)
        XCTAssertEqual(bw?.meetsAA, true)
        XCTAssertEqual(bw?.meetsAAA, true)

        let low = MonokContrastService.contrastRatio(fgHex: "#999999", bgHex: "#AAAAAA")
        XCTAssertEqual(low?.meetsAA, false)

        XCTAssertEqual(MonokContrastService.pickReadableInk(bgHex: "#10131A"), "#FFFFFF")
        XCTAssertEqual(MonokContrastService.pickReadableInk(bgHex: "#F4F6FA"), "#10131A")
        XCTAssertNil(MonokContrastService.relativeLuminance(hex: "not-a-color"))
    }

    func testDateFormatServiceRejectsCalendarRolloverAndClassifiesDayOffsets() {
        XCTAssertTrue(MonokDateFormatService.parseIsoDate("2024-02-29").isValid)
        XCTAssertFalse(MonokDateFormatService.parseIsoDate("2026-02-29").isValid)
        XCTAssertFalse(MonokDateFormatService.parseIsoDate("2026-02-31").isValid)
        XCTAssertFalse(MonokDateFormatService.parseIsoDate("2026-13-01").isValid)
        XCTAssertEqual(MonokDateFormatService.parseIsoDate("2026-12-26").day, 26)
        XCTAssertEqual(MonokDateFormatService.classifyDayOffset(deltaDays: 0), .today)
        XCTAssertEqual(MonokDateFormatService.classifyDayOffset(deltaDays: 1), .tomorrow)
        XCTAssertEqual(MonokDateFormatService.classifyDayOffset(deltaDays: -1), .yesterday)
        XCTAssertEqual(MonokDateFormatService.classifyDayOffset(deltaDays: -5), .past)
        XCTAssertEqual(MonokDateFormatService.classifyDayOffset(deltaDays: 7), .future)
    }

    func testPrivacyMaskServiceRedactsCardsEmailsAndTokens() {
        XCTAssertEqual(MonokPrivacyMaskService.maskLast4("4242424242421234"), "•••• 1234")
        XCTAssertEqual(MonokPrivacyMaskService.maskLast4("1234"), "••••")
        XCTAssertEqual(MonokPrivacyMaskService.maskEmail("alice@monok.ui"), "a***@monok.ui")
        XCTAssertEqual(MonokPrivacyMaskService.maskEmail("a@monok.ui"), "*@monok.ui")
        XCTAssertEqual(MonokPrivacyMaskService.maskSecret("sk_live_abcdefgh1234"), "sk_••••1234")
        XCTAssertEqual(MonokPrivacyMaskService.maskSecret("short"), "•••••")
    }

    func testSlugServiceSanitizesFilenamesAndWindowsReservedNames() {
        XCTAssertEqual(MonokSlugService.slugify("  Monok UI v2.0!  "), "monok-ui-v2-0")
        XCTAssertEqual(MonokSlugService.sanitizeFilename("report:2026/Q4?.pdf"), "report2026Q4.pdf")
        XCTAssertEqual(MonokSlugService.sanitizeFilename("CON.txt"), "_CON.txt")
        XCTAssertEqual(MonokSlugService.sanitizeFilename("nul"), "_nul")
        XCTAssertEqual(MonokSlugService.sanitizeFilename("   ...  "), "export")
    }

    func testCsvEscapeServiceNeutralizesFormulasAndEscapesRfc4180() {
        XCTAssertEqual(MonokCsvEscapeService.escapeCell("plain"), "plain")
        XCTAssertEqual(MonokCsvEscapeService.escapeCell("a,b\"c"), "\"a,b\"\"c\"")
        XCTAssertEqual(MonokCsvEscapeService.escapeCell("=SUM(A1:A2)"), "\"'=SUM(A1:A2)\"")
        XCTAssertEqual(MonokCsvEscapeService.escapeCell("\t=cmd"), "\"'\t=cmd\"")
        XCTAssertEqual(MonokCsvEscapeService.escapeCell("\u{FF1D}1+1"), "\"'\u{FF1D}1+1\"")
        XCTAssertEqual(MonokCsvEscapeService.serializeRow(["ok", "@evil", "a,b"]), "ok,\"'@evil\",\"a,b\"")
    }

    func testDurationServiceFormatsCompactAndVerboseMillis() {
        XCTAssertEqual(MonokDurationService.formatMs(0), "0ms")
        XCTAssertEqual(MonokDurationService.formatMs(420), "420ms")
        XCTAssertEqual(MonokDurationService.formatMs(3_661_000), "1h 1m")
        XCTAssertEqual(MonokDurationService.formatMs(3_661_000, maxUnits: 3), "1h 1m 1s")
        XCTAssertEqual(MonokDurationService.formatMs(3_661_000, compact: false), "1 hr 1 min")
        XCTAssertEqual(MonokDurationService.formatMs(Double.nan), "0ms")
    }

    func testSemverServiceImplementsFullSemver2Precedence() {
        XCTAssertEqual(MonokSemverService.compare("1.0.0-alpha", "1.0.0"), -1)
        XCTAssertEqual(MonokSemverService.compare("1.0.0-alpha.2", "1.0.0-alpha.10"), -1)
        XCTAssertEqual(MonokSemverService.compare("1.0.0-1", "1.0.0-alpha"), -1)
        XCTAssertEqual(MonokSemverService.compare("1.0.0+build.1", "1.0.0+build.2"), 0)
        XCTAssertEqual(MonokSemverService.compare("v2.0.0", "1.9.9"), 1)
        XCTAssertNil(MonokSemverService.compare("bad", "1.0.0"))
        XCTAssertNil(MonokSemverService.parse("1.2.3-"))
        XCTAssertNil(MonokSemverService.parse("1.2.3+"))
        XCTAssertNil(MonokSemverService.parse("1.2.3+build..1"))
        XCTAssertNil(MonokSemverService.parse("1.2.3+build."))
        XCTAssertNil(MonokSemverService.parse("1.2.3+.build"))
    }

    func testRetryAfterServiceParsesAndClampsDeltaSeconds() {
        XCTAssertEqual(MonokRetryAfterService.parseDeltaSeconds("120"), 120)
        XCTAssertEqual(MonokRetryAfterService.parseDeltaSeconds("  0 "), 0)
        XCTAssertEqual(MonokRetryAfterService.parseDeltaSeconds("999999", maxSeconds: 300), 300)
        XCTAssertNil(MonokRetryAfterService.parseDeltaSeconds("-5"))
        XCTAssertNil(MonokRetryAfterService.parseDeltaSeconds("12s"))
    }

    func testJsonPointerServiceEscapesUnescapesAndBlocksPollution() {
        XCTAssertEqual(MonokJsonPointerService.escapeToken("a/b~c"), "a~1b~0c")
        XCTAssertEqual(MonokJsonPointerService.unescapeToken("~01"), "~1")
        XCTAssertEqual(MonokJsonPointerService.parse("/a~1b/c~0d"), ["a/b", "c~d"])
        XCTAssertNil(MonokJsonPointerService.parse("/__proto__/x"))
        XCTAssertNil(MonokJsonPointerService.parse("/constructor/prototype"))
        XCTAssertNil(MonokJsonPointerService.parse("no-slash"))
    }

    func testBase64UrlServiceRoundTripsUtf8WithoutPadding() {
        let encoded = MonokBase64UrlService.encodeUtf8("Hello, 世界! 👋")
        XCTAssertFalse(encoded.contains("="))
        XCTAssertFalse(encoded.contains("+"))
        XCTAssertFalse(encoded.contains("/"))
        XCTAssertEqual(MonokBase64UrlService.decodeUtf8(encoded), "Hello, 世界! 👋")
        XCTAssertNil(MonokBase64UrlService.decodeUtf8("a"))
    }

    func testHttpHeaderServiceRejectsCrlfAndParsesCacheControl() {
        XCTAssertTrue(MonokHttpHeaderService.isValidHeaderName("X-Request-Id"))
        XCTAssertFalse(MonokHttpHeaderService.isValidHeaderName("Bad Header"))
        XCTAssertFalse(MonokHttpHeaderService.isValidHeaderName(""))
        XCTAssertTrue(MonokHttpHeaderService.isValidHeaderValue("application/json; charset=utf-8"))
        XCTAssertFalse(MonokHttpHeaderService.isValidHeaderValue("ok\r\nX-Evil: 1"))
        XCTAssertEqual(MonokHttpHeaderService.parseCacheControlMaxAge("public, max-age=300"), 300)
        XCTAssertNil(MonokHttpHeaderService.parseCacheControlMaxAge("private, no-store, max-age=60"))
        XCTAssertNil(MonokHttpHeaderService.parseCacheControlMaxAge("max-age=-5"))
    }

    func testETagServiceParsesWeakAndMatchesIfNoneMatch() {
        XCTAssertEqual(MonokETagService.parse("W/\"abc123\""), MonokParsedETag(opaqueTag: "abc123", isWeak: true))
        XCTAssertEqual(MonokETagService.parse("\"abc123\""), MonokParsedETag(opaqueTag: "abc123", isWeak: false))
        XCTAssertNil(MonokETagService.parse("w/\"abc\""))
        XCTAssertNil(MonokETagService.parse("abc"))
        XCTAssertTrue(MonokETagService.matchesWeak("W/\"v1\"", "\"v1\""))
        XCTAssertTrue(MonokETagService.matchesIfNoneMatch(header: "\"x\", W/\"v1\"", currentETag: "\"v1\""))
        XCTAssertTrue(MonokETagService.matchesIfNoneMatch(header: "*", currentETag: "\"v1\""))
        XCTAssertFalse(MonokETagService.matchesIfNoneMatch(header: "\"x\", \"y\"", currentETag: "\"v1\""))
    }

    func testMimeServiceParsesAndBlocksUnsafeInline() {
        let parsed = MonokMimeService.parse("Application/JSON; charset=\"UTF-8\"")
        XCTAssertEqual(parsed, MonokParsedMimeType(type: "application", subtype: "json", essence: "application/json", charset: "utf-8", isSafeInline: true))
        XCTAssertTrue(MonokMimeService.isSafeInline("image/png"))
        XCTAssertTrue(MonokMimeService.isSafeInline("application/pdf"))
        XCTAssertFalse(MonokMimeService.isSafeInline("text/html; charset=utf-8"))
        XCTAssertFalse(MonokMimeService.isSafeInline("image/svg+xml"))
        XCTAssertFalse(MonokMimeService.isSafeInline("application/xhtml+xml"))
        XCTAssertFalse(MonokMimeService.isSafeInline("text/javascript"))
        XCTAssertNil(MonokMimeService.parse("not-a-mime"))
        XCTAssertFalse(MonokMimeService.isSafeInline("bad/type/extra"))
    }

    func testAcceptLanguageServiceNegotiatesQValuesAndExclusions() {
        let ranges = MonokAcceptLanguageService.parse("fr-CH, fr;q=0.9, en;q=0.8, de;q=0.7, *;q=0.5")
        XCTAssertEqual(ranges.first?.tag, "fr-ch")
        XCTAssertEqual(ranges.first?.quality, 1.0)
        XCTAssertEqual(ranges.last?.tag, "*")
        XCTAssertEqual(MonokAcceptLanguageService.negotiate(header: "zh-CN,zh;q=0.9,en;q=0.8", supported: ["en", "zh-Hans"]), "zh-Hans")
        XCTAssertEqual(MonokAcceptLanguageService.negotiate(header: "en;q=0, *;q=0.5", supported: ["en", "ar"]), "ar")
        XCTAssertNil(MonokAcceptLanguageService.negotiate(header: "en;q=0, *;q=0", supported: ["en"]))
        XCTAssertEqual(MonokAcceptLanguageService.negotiate(header: "bad;q=1.5, de;q=0.4", supported: ["en", "de"]), "de")
        XCTAssertEqual(MonokAcceptLanguageService.negotiate(header: "ja-JP", supported: ["en", "fr"], fallback: "en"), "en")
    }

    func testOriginServiceNormalizesDefaultPortsAndBlocksSpoofs() {
        XCTAssertEqual(MonokOriginService.parse("HTTPS://Example.COM:443")?.canonical, "https://example.com")
        XCTAssertEqual(MonokOriginService.parse("http://localhost:80")?.canonical, "http://localhost")
        XCTAssertEqual(MonokOriginService.parse("https://[::1]:8443")?.canonical, "https://[::1]:8443")
        XCTAssertNil(MonokOriginService.parse("null"))
        XCTAssertNil(MonokOriginService.parse("https://user:pass@example.com"))
        XCTAssertNil(MonokOriginService.parse("https://example.com/path"))
        XCTAssertTrue(MonokOriginService.isAllowed("https://app.example.com:443", allowlist: ["https://app.example.com"]))
        XCTAssertFalse(MonokOriginService.isAllowed("https://app.example.com.evil.test", allowlist: ["https://app.example.com"]))
    }

    func testCspPolicyServiceAuditsDirectivesAndRejectsUnsafeSources() {
        XCTAssertTrue(MonokCspPolicyService.isStrictSafe("default-src 'self'; script-src 'nonce-abc123' 'strict-dynamic'"))
        let unsafe = MonokCspPolicyService.auditFindings("default-src 'self'; script-src 'unsafe-inline' 'unsafe-eval' * data:; default-src 'none'")
        XCTAssertTrue(unsafe.contains("unsafe-inline-script"))
        XCTAssertTrue(unsafe.contains("unsafe-eval-script"))
        XCTAssertTrue(unsafe.contains("wildcard-script"))
        XCTAssertTrue(unsafe.contains("data-script"))
        XCTAssertTrue(unsafe.contains("duplicate-directive"))
        XCTAssertFalse(MonokCspPolicyService.isStrictSafe("script-src 'self'"))
        XCTAssertFalse(MonokCspPolicyService.isStrictSafe("default-src 'self'\r\nX-Evil: 1"))
    }

    func testRangeHeaderServiceParsesSingleSuffixAndClampsBounds() {
        XCTAssertEqual(MonokRangeHeaderService.parse("bytes=0-99", totalLength: 1000)?.contentRange, "bytes 0-99/1000")
        XCTAssertEqual(MonokRangeHeaderService.parse("bytes=0-99", totalLength: 1000)?.length, 100)
        XCTAssertEqual(MonokRangeHeaderService.parse("bytes=900-", totalLength: 1000)?.contentRange, "bytes 900-999/1000")
        XCTAssertEqual(MonokRangeHeaderService.parse("bytes=-250", totalLength: 1000)?.contentRange, "bytes 750-999/1000")
        XCTAssertEqual(MonokRangeHeaderService.parse("bytes=0-5000", totalLength: 1000)?.end, 999)
        XCTAssertNil(MonokRangeHeaderService.parse("bytes=500-100", totalLength: 1000))
        XCTAssertNil(MonokRangeHeaderService.parse("bytes=1000-1200", totalLength: 1000))
        XCTAssertNil(MonokRangeHeaderService.parse("items=0-5", totalLength: 1000))
    }

    func testLinkHeaderServiceSplitsQuotedCommasAndBlocksUnsafeSchemes() {
        let header = "<https://api.example.com/items?page=2>; rel=\"next\"; title=\"Page 2, Next\", <https://api.example.com/items?page=5>; rel=\"last\""
        let links = MonokLinkHeaderService.parse(header)
        XCTAssertEqual(links.count, 2)
        XCTAssertEqual(links[0].title, "Page 2, Next")
        XCTAssertEqual(MonokLinkHeaderService.nextPageUrl(header), "https://api.example.com/items?page=2")
        XCTAssertTrue(MonokLinkHeaderService.parse("<javascript:alert(1)>; rel=\"next\"").isEmpty)
        XCTAssertTrue(MonokLinkHeaderService.parse("<https://a.test>; rel=\"next\"\r\nX-Evil: 1").isEmpty)
    }

    func testEncodingServiceNegotiatesAcceptEncodingAndExclusions() {
        XCTAssertEqual(MonokEncodingService.negotiate(header: "gzip;q=0.8, br;q=1.0", supported: ["gzip", "br", "identity"]), "br")
        XCTAssertEqual(MonokEncodingService.negotiate(header: "br;q=0, gzip;q=0.5", supported: ["br", "gzip", "identity"]), "gzip")
        XCTAssertNil(MonokEncodingService.negotiate(header: "*;q=0", supported: ["br", "gzip", "identity"]))
        XCTAssertEqual(MonokEncodingService.negotiate(header: "", supported: ["br", "gzip", "identity"]), "identity")
        XCTAssertNil(MonokEncodingService.negotiate(header: "br\r\nX-Evil: 1", supported: ["br", "identity"]))
    }

    func testHstsServiceParsesAndChecksPreloadEligibility() {
        XCTAssertTrue(MonokHstsService.isPreloadEligible("max-age=31536000; includeSubDomains; preload"))
        XCTAssertTrue(MonokHstsService.isPreloadEligible("max-age=\"63072000\"; includeSubDomains; preload"))
        XCTAssertFalse(MonokHstsService.isPreloadEligible("max-age=3600; includeSubDomains; preload"))
        XCTAssertNil(MonokHstsService.parse("max-age=31536000; max-age=100"))
        XCTAssertNil(MonokHstsService.parse("max-age=31536000\r\nX-Evil: 1"))
    }

    func testVaryServiceParsesAndMergesHeaders() {
        XCTAssertEqual(MonokVaryService.parse("Accept-Encoding, origin, Origin"), ["accept-encoding", "origin"])
        XCTAssertEqual(MonokVaryService.parse("Origin, *"), ["*"])
        XCTAssertEqual(MonokVaryService.merge("Accept-Encoding, Origin", "origin, Accept-Language"), "accept-encoding, origin, accept-language")
        XCTAssertEqual(MonokVaryService.merge("Origin", "*"), "*")
        XCTAssertNil(MonokVaryService.parse("Origin\r\nX-Evil: 1"))
    }

    func testHttpStatusServiceClassifiesAndDetectsRetryableCodes() {
        XCTAssertEqual(MonokHttpStatusService.statusClass(200), "2xx")
        XCTAssertEqual(MonokHttpStatusService.statusClass(503), "5xx")
        XCTAssertNil(MonokHttpStatusService.statusClass(99))
        XCTAssertTrue(MonokHttpStatusService.isRetryable(429))
        XCTAssertFalse(MonokHttpStatusService.isRetryable(404))
    }
}
