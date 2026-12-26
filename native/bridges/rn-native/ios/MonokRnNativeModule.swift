import ExpoModulesCore
import MonokNativeCore

/// Expo Modules API bridge wrapping pure-Swift `MonokNativeCore` services.
/// Keeps zero visual component logic or duplicate native service copies.
public final class MonokRnNativeModule: Module {
    public func definition() -> ModuleDefinition {
        Name("MonokRnNative")

        Events("onActionSheetEvent")

        Function("isAvailable") { () -> Bool in
            return true
        }

        Function("triggerHaptic") { (styleName: String) -> Bool in
            guard let style = MonokHapticStyle(rawValue: styleName) else {
                return false
            }
            return MonokHapticsService.shared.trigger(style)
        }

        AsyncFunction("presentActionSheet") { (rawRequest: [String: Any]) -> Bool in
            guard let presentationId = rawRequest["presentationId"] as? String else {
                return false
            }
            let title = rawRequest["title"] as? String
            let message = rawRequest["message"] as? String
            let allowInteractiveDismiss = rawRequest["allowInteractiveDismiss"] as? Bool ?? true

            let rawItems = rawRequest["items"] as? [[String: Any]] ?? []
            let items: [ActionSheetItem] = rawItems.compactMap { dict in
                guard let id = dict["id"] as? String,
                      let label = dict["label"] as? String else {
                    return nil
                }
                let styleRaw = dict["style"] as? String ?? "default"
                let style = ActionSheetItemStyle(rawValue: styleRaw) ?? .default
                let disabled = dict["disabled"] as? Bool ?? false
                return ActionSheetItem(id: id, label: label, style: style, disabled: disabled)
            }

            let theme = (rawRequest["theme"] as? [String: Any]).flatMap { MonokThemePayload.decode(from: $0) }
            let anchor: ActionSheetAnchor? = (rawRequest["anchor"] as? [String: Any]).flatMap { dict in
                guard let x = (dict["x"] as? NSNumber)?.doubleValue,
                      let y = (dict["y"] as? NSNumber)?.doubleValue,
                      let width = (dict["width"] as? NSNumber)?.doubleValue,
                      let height = (dict["height"] as? NSNumber)?.doubleValue else {
                    return nil
                }
                return ActionSheetAnchor(x: x, y: y, width: width, height: height)
            }

            let request = ActionSheetRequest(
                presentationId: presentationId,
                title: title,
                message: message,
                items: items,
                allowInteractiveDismiss: allowInteractiveDismiss,
                theme: theme,
                anchor: anchor
            )

            let callbacks = ActionSheetCallbacks(
                onRequestClose: { [weak self] id, reason in
                    self?.sendEvent("onActionSheetEvent", [
                        "type": "requestClose",
                        "presentationId": id,
                        "reason": reason.rawValue
                    ])
                },
                onWillDismiss: { [weak self] id, reason in
                    self?.sendEvent("onActionSheetEvent", [
                        "type": "willDismiss",
                        "presentationId": id,
                        "reason": reason.rawValue
                    ])
                },
                onDidDismiss: { [weak self] id, reason in
                    self?.sendEvent("onActionSheetEvent", [
                        "type": "didDismiss",
                        "presentationId": id,
                        "reason": reason.rawValue
                    ])
                },
                onSelect: { [weak self] id, itemId in
                    self?.sendEvent("onActionSheetEvent", [
                        "type": "select",
                        "presentationId": id,
                        "itemId": itemId
                    ])
                }
            )

            return MonokActionSheetService.shared.present(request: request, callbacks: callbacks)
        }

        Function("dismissActionSheet") { (presentationId: String) in
            MonokActionSheetService.shared.dismiss(presentationId: presentationId, reason: .programmatic)
        }

        AsyncFunction("presentAlert") { (rawRequest: [String: Any], promise: Promise) in
            guard let presentationId = rawRequest["presentationId"] as? String,
                  let title = rawRequest["title"] as? String else {
                promise.resolve("unavailable")
                return
            }
            let message = rawRequest["message"] as? String
            let confirmLabel = rawRequest["confirmLabel"] as? String ?? "OK"
            let cancelLabel = rawRequest["cancelLabel"] as? String
            let destructive = rawRequest["destructive"] as? Bool ?? false
            let theme = (rawRequest["theme"] as? [String: Any]).flatMap { MonokThemePayload.decode(from: $0) }

            let request = AlertRequest(
                presentationId: presentationId,
                title: title,
                message: message,
                confirmLabel: confirmLabel,
                cancelLabel: cancelLabel,
                destructive: destructive,
                theme: theme
            )
            MonokAlertService.shared.present(request: request) { _, outcome in
                promise.resolve(outcome.rawValue)
            }
        }

        Function("clampDateIso") { (valueIso: String, minIso: String?, maxIso: String?) -> String in
            return MonokDatePickerService.clampIsoDate(valueIso: valueIso, minIso: minIso, maxIso: maxIso)
        }

        AsyncFunction("presentDatePicker") { (rawRequest: [String: Any], promise: Promise) in
            guard let presentationId = rawRequest["presentationId"] as? String else {
                promise.resolve(["outcome": "unavailable"])
                return
            }
            let modeRaw = rawRequest["mode"] as? String ?? "date"
            let mode = DatePickerMode(rawValue: modeRaw) ?? .date
            let valueIso = rawRequest["valueIso"] as? String
            let minIso = rawRequest["minIso"] as? String
            let maxIso = rawRequest["maxIso"] as? String
            let title = rawRequest["title"] as? String
            let theme = (rawRequest["theme"] as? [String: Any]).flatMap { MonokThemePayload.decode(from: $0) }

            let request = DatePickerRequest(
                presentationId: presentationId,
                mode: mode,
                valueIso: valueIso,
                minIso: minIso,
                maxIso: maxIso,
                title: title,
                theme: theme
            )
            MonokDatePickerService.shared.present(request: request) { _, outcome, picked in
                var payload: [String: Any] = ["outcome": outcome.rawValue]
                if let picked {
                    payload["valueIso"] = picked
                }
                promise.resolve(payload)
            }
        }

        Function("isAllowedMediaUrl") { (url: String) -> Bool in
            return MonokMediaPreviewService.isAllowedMediaUrl(url)
        }

        AsyncFunction("presentShare") { (rawRequest: [String: Any], promise: Promise) in
            guard let presentationId = rawRequest["presentationId"] as? String else {
                promise.resolve("invalid")
                return
            }
            let title = rawRequest["title"] as? String
            let text = rawRequest["text"] as? String
            let url = rawRequest["url"] as? String
            let anchor: ShareAnchorRect? = (rawRequest["anchor"] as? [String: Any]).flatMap { dict in
                guard let x = (dict["x"] as? NSNumber)?.doubleValue,
                      let y = (dict["y"] as? NSNumber)?.doubleValue,
                      let width = (dict["width"] as? NSNumber)?.doubleValue,
                      let height = (dict["height"] as? NSNumber)?.doubleValue else {
                    return nil
                }
                return ShareAnchorRect(x: x, y: y, width: width, height: height)
            }
            let request = ShareRequest(
                presentationId: presentationId,
                title: title,
                text: text,
                url: url,
                anchor: anchor
            )
            MonokShareService.shared.present(request: request) { _, outcome in
                promise.resolve(outcome.rawValue)
            }
        }

        Function("clipboardHasString") { () -> Bool in
            return MonokClipboardService.shared.hasString()
        }

        Function("clipboardSetString") { (rawRequest: [String: Any]) -> [String: Any] in
            let text = rawRequest["text"] as? String ?? ""
            let isSensitive = rawRequest["isSensitive"] as? Bool ?? false
            let localOnly = rawRequest["localOnly"] as? Bool
            let expiresInSeconds = (rawRequest["expiresInSeconds"] as? NSNumber)?.doubleValue
            let maxUtf8Bytes = (rawRequest["maxUtf8Bytes"] as? NSNumber)?.intValue
                ?? ClipboardWriteRequest.defaultMaxUtf8Bytes
            let request = ClipboardWriteRequest(
                presentationId: rawRequest["presentationId"] as? String ?? "clipboard",
                text: text,
                isSensitive: isSensitive,
                localOnly: localOnly,
                expiresInSeconds: expiresInSeconds,
                maxUtf8Bytes: maxUtf8Bytes,
                label: rawRequest["label"] as? String
            )
            let result = MonokClipboardService.shared.setString(request)
            return [
                "outcome": result.outcome.rawValue,
                "byteLength": result.byteLength,
                "localOnlyApplied": result.localOnlyApplied,
                "expirationApplied": result.expirationApplied
            ]
        }

        Function("clipboardGetString") { () -> String? in
            return MonokClipboardService.shared.getString()
        }

        Function("clipboardClear") { () -> Bool in
            return MonokClipboardService.shared.clear()
        }

        Function("biometricCheckAvailability") { (allowDeviceFallback: Bool) -> [String: Any] in
            let avail = MonokBiometricService.shared.checkAvailability(allowDeviceFallback: allowDeviceFallback)
            var out: [String: Any] = [
                "hasHardware": avail.hasHardware,
                "isEnrolled": avail.isEnrolled,
                "biometricType": avail.biometricType.rawValue
            ]
            if let reason = avail.reasonIfUnavailable {
                out["reasonIfUnavailable"] = reason.rawValue
            }
            return out
        }

        AsyncFunction("biometricAuthenticate") { (rawRequest: [String: Any], promise: Promise) in
            let req = BiometricAuthRequest(
                presentationId: rawRequest["presentationId"] as? String ?? "biometric",
                reason: rawRequest["reason"] as? String ?? "",
                fallbackLabel: rawRequest["fallbackLabel"] as? String,
                cancelLabel: rawRequest["cancelLabel"] as? String,
                allowDeviceFallback: rawRequest["allowDeviceFallback"] as? Bool ?? true
            )
            MonokBiometricService.shared.authenticate(request: req) { res in
                promise.resolve([
                    "presentationId": res.presentationId,
                    "success": res.success,
                    "outcome": res.outcome.rawValue,
                    "shouldRetry": false
                ])
            }
        }

        AsyncFunction("openExternalUrl") { (rawRequest: [String: Any], promise: Promise) in
            let req = OpenUrlRequest(
                url: rawRequest["url"] as? String ?? "",
                allowedDomains: rawRequest["allowedDomains"] as? [String] ?? [],
                allowHttp: rawRequest["allowHttp"] as? Bool ?? false,
                allowMailtoTel: rawRequest["allowMailtoTel"] as? Bool ?? false
            )
            MonokLinkingService.shared.openExternalUrl(req) { outcome in
                promise.resolve(outcome.rawValue)
            }
        }

        Function("getNetworkSnapshot") { () -> [String: Any] in
            let fallback = NetworkSnapshot(reachability: .online, transport: .other)
            return [
                "reachability": fallback.reachability.rawValue,
                "transport": fallback.transport.rawValue,
                "isExpensive": fallback.isExpensive,
                "isConstrained": fallback.isConstrained,
                "shouldDegradeMedia": fallback.shouldDegradeMedia
            ]
        }

        Function("activateKeepAwake") { (tag: String?) -> [String: Any] in
            let snap = MonokKeepAwakeService.shared.activate(tag: tag)
            return ["isActive": snap.isActive, "activeTags": snap.activeTags]
        }

        Function("deactivateKeepAwake") { (tag: String?) -> [String: Any] in
            let snap = MonokKeepAwakeService.shared.deactivate(tag: tag)
            return ["isActive": snap.isActive, "activeTags": snap.activeTags]
        }

        Function("releaseAllKeepAwake") { () -> [String: Any] in
            let snap = MonokKeepAwakeService.shared.releaseAll()
            return ["isActive": snap.isActive, "activeTags": snap.activeTags]
        }

        Function("getKeepAwakeSnapshot") { () -> [String: Any] in
            let snap = MonokKeepAwakeService.shared.snapshot()
            return ["isActive": snap.isActive, "activeTags": snap.activeTags]
        }

        Function("setOrientationLock") { (rawLock: String) -> [String: Any] in
            let snap = MonokOrientationService.shared.setLock(MonokOrientationService.parseLock(rawLock))
            return ["lock": snap.lock.rawValue, "preferenceOnly": snap.preferenceOnly]
        }

        Function("unlockOrientation") { () -> [String: Any] in
            let snap = MonokOrientationService.shared.unlock()
            return ["lock": snap.lock.rawValue, "preferenceOnly": snap.preferenceOnly]
        }

        Function("getOrientationSnapshot") { () -> [String: Any] in
            let snap = MonokOrientationService.shared.snapshot()
            return ["lock": snap.lock.rawValue, "preferenceOnly": snap.preferenceOnly]
        }

        Function("getDevicePowerThermalSnapshot") { () -> [String: Any] in
            let snap = MonokDeviceStateService.shared.currentSnapshot()
            return [
                "isLowPowerMode": snap.isLowPowerMode,
                "thermalLevel": snap.thermalLevel.rawValue,
                "shouldThrottleMotion": snap.shouldThrottleMotion,
                "shouldDisableOpticalBlur": snap.shouldDisableOpticalBlur
            ]
        }

        Function("setBrightness") { (level: Double) -> [String: Any] in
            let snap = MonokBrightnessService.shared.saveAndSet(level: level)
            return [
                "currentLevel": snap.currentLevel as Any,
                "savedLevel": snap.savedLevel as Any,
                "isOverridden": snap.isOverridden
            ]
        }

        Function("restoreBrightness") { () -> [String: Any] in
            let snap = MonokBrightnessService.shared.restore()
            return [
                "currentLevel": snap.currentLevel as Any,
                "savedLevel": snap.savedLevel as Any,
                "isOverridden": snap.isOverridden
            ]
        }

        Function("getBrightnessSnapshot") { () -> [String: Any] in
            let snap = MonokBrightnessService.shared.snapshot()
            return [
                "currentLevel": snap.currentLevel as Any,
                "savedLevel": snap.savedLevel as Any,
                "isOverridden": snap.isOverridden
            ]
        }

        Function("getLocaleSnapshot") { () -> [String: Any] in
            let snap = MonokLocaleService.shared.currentSnapshot()
            return [
                "languageTag": snap.languageTag,
                "languageCode": snap.languageCode,
                "regionCode": snap.regionCode as Any,
                "isRTL": snap.isRTL,
                "uses24HourClock": snap.uses24HourClock,
                "currencyCode": snap.currencyCode as Any
            ]
        }

        Function("enableScreenSecurity") { (tag: String?) -> [String: Any] in
            let snap = MonokScreenSecurityService.shared.enable(tag: tag)
            return ["isProtected": snap.isProtected, "activeTags": snap.activeTags, "isScreenCaptured": snap.isScreenCaptured]
        }

        Function("disableScreenSecurity") { (tag: String?) -> [String: Any] in
            let snap = MonokScreenSecurityService.shared.disable(tag: tag)
            return ["isProtected": snap.isProtected, "activeTags": snap.activeTags, "isScreenCaptured": snap.isScreenCaptured]
        }

        Function("releaseAllScreenSecurity") { () -> [String: Any] in
            let snap = MonokScreenSecurityService.shared.releaseAll()
            return ["isProtected": snap.isProtected, "activeTags": snap.activeTags, "isScreenCaptured": snap.isScreenCaptured]
        }

        Function("getScreenSecuritySnapshot") { () -> [String: Any] in
            let snap = MonokScreenSecurityService.shared.snapshot()
            return ["isProtected": snap.isProtected, "activeTags": snap.activeTags, "isScreenCaptured": snap.isScreenCaptured]
        }

        Function("getAppMetaSnapshot") { () -> [String: Any] in
            let snap = MonokAppMetaService.shared.currentSnapshot()
            return [
                "appVersion": snap.appVersion,
                "buildNumber": snap.buildNumber,
                "bundleId": snap.bundleId,
                "installChannel": snap.installChannel.rawValue,
                "isDebugBuild": snap.isDebugBuild
            ]
        }

        Function("getBatterySnapshot") { () -> [String: Any] in
            let snap = MonokBatteryService.shared.currentSnapshot()
            return [
                "levelPercent": snap.levelPercent as Any,
                "state": snap.state.rawValue,
                "isCharging": snap.isCharging,
                "isLowBattery": snap.isLowBattery
            ]
        }

        Function("cryptoSha256Hex") { (input: String) -> String in
            return MonokCryptoService.sha256Hex(input)
        }

        Function("cryptoRandomUuid") { () -> String in
            return MonokCryptoService.randomUuid()
        }

        Function("cryptoRandomHexBytes") { (count: Int) -> String in
            return MonokCryptoService.randomHexBytes(count: count)
        }

        Function("getDeviceInfoSnapshot") { () -> [String: Any] in
            let snap = MonokDeviceInfoService.shared.currentSnapshot()
            return [
                "brand": snap.brand,
                "model": snap.model,
                "osName": snap.osName,
                "osVersion": snap.osVersion,
                "isEmulator": snap.isEmulator,
                "formFactor": snap.formFactor.rawValue
            ]
        }

        Function("getAccessibilitySnapshot") { () -> [String: Any] in
            let snap = MonokAccessibilityService.shared.currentSnapshot()
            return [
                "screenReaderEnabled": snap.screenReaderEnabled,
                "reduceMotionEnabled": snap.reduceMotionEnabled,
                "boldTextEnabled": snap.boldTextEnabled,
                "fontScale": snap.fontScale,
                "prefersLargeText": snap.prefersLargeText
            ]
        }

        Function("getKeyboardInsetSnapshot") { () -> [String: Any] in
            let snap = MonokKeyboardService.shared.snapshot()
            return [
                "isVisible": snap.isVisible,
                "heightPx": snap.heightPx,
                "animationDurationMs": snap.animationDurationMs
            ]
        }

        Function("getPermissionStatus") { (rawCapability: String) -> [String: Any] in
            guard let cap = MonokPermissionStatusService.parseCapability(rawCapability) else {
                return [
                    "capability": rawCapability,
                    "state": MonokPermissionState.unavailable.rawValue,
                    "canRequestPrompt": false,
                    "shouldOpenSettings": false
                ]
            }
            let snap = MonokPermissionStatusService.shared.status(for: cap)
            return [
                "capability": snap.capability.rawValue,
                "state": snap.state.rawValue,
                "canRequestPrompt": snap.canRequestPrompt,
                "shouldOpenSettings": snap.shouldOpenSettings
            ]
        }

        Function("parseDeepLink") { (rawUrl: String, allowedSchemes: [String]?) -> [String: Any] in
            let parsed = MonokDeepLinkParserService.parse(
                rawUrl: rawUrl,
                allowedSchemes: allowedSchemes ?? ["monok", "https"]
            )
            return [
                "isValid": parsed.isValid,
                "scheme": parsed.scheme,
                "host": parsed.host,
                "path": parsed.path,
                "query": parsed.query,
                "rejectionReason": parsed.rejectionReason as Any
            ]
        }

        Function("validateStorageEnvelope") { (key: String, payload: String, expiresAtEpochMs: Double?, maxUtf8Bytes: Int?) -> [String: Any] in
            let check = MonokStorageEnvelopeService.validate(
                key: key,
                payload: payload,
                expiresAtEpochMs: expiresAtEpochMs,
                maxUtf8Bytes: maxUtf8Bytes ?? MonokStorageEnvelopeService.defaultMaxUtf8Bytes
            )
            return [
                "isValid": check.isValid,
                "key": check.key,
                "byteLength": check.byteLength,
                "isExpired": check.isExpired,
                "rejectionReason": check.rejectionReason as Any
            ]
        }

        Function("computeContrastRatio") { (fgHex: String, bgHex: String) -> [String: Any]? in
            guard let report = MonokContrastService.contrastRatio(fgHex: fgHex, bgHex: bgHex) else {
                return nil
            }
            return [
                "ratio": report.ratio,
                "meetsAA": report.meetsAA,
                "meetsAALarge": report.meetsAALarge,
                "meetsAAA": report.meetsAAA
            ]
        }

        Function("parseIsoDate") { (raw: String) -> [String: Any] in
            let parsed = MonokDateFormatService.parseIsoDate(raw)
            return [
                "isValid": parsed.isValid,
                "year": parsed.year,
                "month": parsed.month,
                "day": parsed.day,
                "canonical": parsed.canonical as Any
            ]
        }

        Function("maskPrivacyValue") { (kind: String, raw: String) -> String in
            switch kind {
            case "last4": return MonokPrivacyMaskService.maskLast4(raw)
            case "email": return MonokPrivacyMaskService.maskEmail(raw)
            default: return MonokPrivacyMaskService.maskSecret(raw)
            }
        }

        Function("sanitizeFilename") { (raw: String, fallback: String?) -> String in
            return MonokSlugService.sanitizeFilename(raw, fallback: fallback ?? "export")
        }

        Function("escapeCsvCell") { (raw: String, neutralizeFormulas: Bool?) -> String in
            return MonokCsvEscapeService.escapeCell(raw, neutralizeFormulas: neutralizeFormulas ?? true)
        }

        Function("formatDurationMs") { (valueMs: Double, maxUnits: Int?, compact: Bool?) -> String in
            return MonokDurationService.formatMs(valueMs, maxUnits: maxUnits ?? 2, compact: compact ?? true)
        }

        Function("compareSemver2") { (lhs: String, rhs: String) -> Int? in
            return MonokSemverService.compare(lhs, rhs)
        }

        Function("parseRetryAfterSeconds") { (raw: String, maxSeconds: Int?) -> Int? in
            return MonokRetryAfterService.parseDeltaSeconds(raw, maxSeconds: maxSeconds ?? 86_400)
        }

        Function("parseJsonPointer") { (pointer: String) -> [String]? in
            return MonokJsonPointerService.parse(pointer)
        }

        Function("encodeBase64UrlUtf8") { (raw: String) -> String in
            return MonokBase64UrlService.encodeUtf8(raw)
        }

        Function("parseCacheControlMaxAge") { (headerValue: String) -> Int? in
            return MonokHttpHeaderService.parseCacheControlMaxAge(headerValue)
        }

        Function("matchesIfNoneMatch") { (header: String, currentETag: String) -> Bool in
            return MonokETagService.matchesIfNoneMatch(header: header, currentETag: currentETag)
        }

        Function("isSafeInlineMime") { (raw: String) -> Bool in
            return MonokMimeService.isSafeInline(raw)
        }

        Function("negotiateLanguage") { (header: String, supported: [String], fallback: String?) -> String? in
            return MonokAcceptLanguageService.negotiate(header: header, supported: supported, fallback: fallback)
        }

        Function("isAllowedOrigin") { (candidate: String, allowlist: [String]) -> Bool in
            return MonokOriginService.isAllowed(candidate, allowlist: allowlist)
        }

        Function("isStrictSafeCsp") { (header: String) -> Bool in
            return MonokCspPolicyService.isStrictSafe(header)
        }

        Function("parseByteRange") { (header: String, totalLength: Double) -> [String: Any]? in
            guard let total = Int64(exactly: totalLength), let r = MonokRangeHeaderService.parse(header, totalLength: total) else { return nil }
            return ["start": r.start, "end": r.end, "length": r.length, "contentRange": r.contentRange]
        }

        Function("getNextLinkUrl") { (header: String) -> String? in
            return MonokLinkHeaderService.nextPageUrl(header)
        }

        Function("negotiateEncoding") { (header: String, supported: [String]) -> String? in
            return MonokEncodingService.negotiate(header: header, supported: supported)
        }

        Function("isHstsPreloadEligible") { (header: String) -> Bool in
            return MonokHstsService.isPreloadEligible(header)
        }

        Function("mergeVaryHeaders") { (first: String, second: String) -> String? in
            return MonokVaryService.merge(first, second)
        }

        Function("isRetryableHttpStatus") { (code: Int) -> Bool in
            return MonokHttpStatusService.isRetryable(code)
        }
    }
}
