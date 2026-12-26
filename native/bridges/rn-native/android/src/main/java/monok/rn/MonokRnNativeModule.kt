package monok.rn

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import monok.core.ActionSheetCallbacks
import monok.core.ActionSheetDismissReason
import monok.core.ActionSheetItem
import monok.core.ActionSheetItemStyle
import monok.core.ActionSheetRequest
import monok.core.AlertRequest
import monok.core.DatePickerMode
import monok.core.DatePickerRequest
import monok.core.DatePickerResult
import monok.core.MonokActionSheetService
import monok.core.MonokAlertService
import monok.core.MonokDatePickerService
import monok.core.MonokHapticStyle
import monok.core.MonokHapticsService
import monok.core.MonokMediaPreviewService
import monok.core.BiometricAuthRequest
import monok.core.ClipboardWriteRequest
import monok.core.MonokBiometricService
import monok.core.MonokBrightnessService
import monok.core.MonokClipboardService
import monok.core.MonokDeviceStateService
import monok.core.MonokKeepAwakeService
import monok.core.MonokLinkingService
import monok.core.MonokLocaleService
import monok.core.MonokNetworkService
import monok.core.MonokOrientationService
import monok.core.MonokScreenSecurityService
import monok.core.MonokAppMetaService
import monok.core.MonokBatteryService
import monok.core.MonokCryptoService
import monok.core.MonokDeviceInfoService
import monok.core.MonokAccessibilityService
import monok.core.MonokKeyboardService
import monok.core.MonokPermissionCapability
import monok.core.MonokPermissionState
import monok.core.MonokPermissionStatusService
import monok.core.MonokDeepLinkParserService
import monok.core.MonokStorageEnvelopeService
import monok.core.MonokContrastService
import monok.core.MonokDateFormatService
import monok.core.MonokPrivacyMaskService
import monok.core.MonokSlugService
import monok.core.MonokCsvEscapeService
import monok.core.MonokDurationService
import monok.core.MonokSemverService
import monok.core.MonokRetryAfterService
import monok.core.MonokJsonPointerService
import monok.core.MonokBase64UrlService
import monok.core.MonokHttpHeaderService
import monok.core.MonokETagService
import monok.core.MonokMimeService
import monok.core.MonokAcceptLanguageService
import monok.core.MonokOriginService
import monok.core.MonokCspPolicyService
import monok.core.MonokRangeHeaderService
import monok.core.MonokLinkHeaderService
import monok.core.MonokEncodingService
import monok.core.OrientationLock
import monok.core.MonokShareService
import monok.core.OpenUrlRequest
import monok.core.MonokThemePayload
import monok.core.MonokToastService
import monok.core.NativeToastMessage
import monok.core.NativeToastTone
import monok.core.ShareRequest

/**
 * Expo Modules API bridge wrapping pure-Kotlin `monok.core` services.
 * Visual marketplace components never bundle private copies of `monok.core`.
 */
class MonokRnNativeModule : Module() {
    override fun definition() = ModuleDefinition {
        Name("MonokRnNative")

        Events("onActionSheetEvent")

        Function("isAvailable") { true }

        Function("triggerHaptic") { styleName: String ->
            val style = MonokHapticStyle.fromWireName(styleName) ?: return@Function false
            val rootView = appContext.currentActivity?.window?.decorView
            MonokHapticsService.trigger(rootView, style)
        }

        AsyncFunction("presentActionSheet") { rawRequest: Map<String, Any?> ->
            val presentationId = rawRequest["presentationId"] as? String ?: return@AsyncFunction false
            val title = rawRequest["title"] as? String
            val message = rawRequest["message"] as? String
            val allowInteractiveDismiss = rawRequest["allowInteractiveDismiss"] as? Boolean ?: true

            @Suppress("UNCHECKED_CAST")
            val rawItems = rawRequest["items"] as? List<Map<String, Any?>> ?: emptyList()
            val items = rawItems.mapNotNull { itemMap ->
                val id = itemMap["id"] as? String ?: return@mapNotNull null
                val label = itemMap["label"] as? String ?: return@mapNotNull null
                val style = ActionSheetItemStyle.fromWireName(itemMap["style"] as? String)
                val disabled = itemMap["disabled"] as? Boolean ?: false
                ActionSheetItem(id = id, label = label, style = style, disabled = disabled)
            }

            @Suppress("UNCHECKED_CAST")
            val rawTheme = rawRequest["theme"] as? Map<String, Any?>
            val theme = MonokThemePayload.fromMap(rawTheme)

            val request = ActionSheetRequest(
                presentationId = presentationId,
                title = title,
                message = message,
                items = items,
                allowInteractiveDismiss = allowInteractiveDismiss,
                theme = theme
            )

            val callbacks = object : ActionSheetCallbacks {
                override fun onRequestClose(presentationId: String, reason: ActionSheetDismissReason) {
                    sendEvent(
                        "onActionSheetEvent",
                        mapOf(
                            "type" to "requestClose",
                            "presentationId" to presentationId,
                            "reason" to reason.wireName
                        )
                    )
                }

                override fun onWillDismiss(presentationId: String, reason: ActionSheetDismissReason) {
                    sendEvent(
                        "onActionSheetEvent",
                        mapOf(
                            "type" to "willDismiss",
                            "presentationId" to presentationId,
                            "reason" to reason.wireName
                        )
                    )
                }

                override fun onDidDismiss(presentationId: String, reason: ActionSheetDismissReason) {
                    sendEvent(
                        "onActionSheetEvent",
                        mapOf(
                            "type" to "didDismiss",
                            "presentationId" to presentationId,
                            "reason" to reason.wireName
                        )
                    )
                }

                override fun onSelect(presentationId: String, itemId: String) {
                    sendEvent(
                        "onActionSheetEvent",
                        mapOf(
                            "type" to "select",
                            "presentationId" to presentationId,
                            "itemId" to itemId
                        )
                    )
                }
            }

            MonokActionSheetService.present(appContext.currentActivity, request, callbacks)
        }

        Function("dismissActionSheet") { presentationId: String ->
            MonokActionSheetService.dismiss(presentationId, ActionSheetDismissReason.PROGRAMMATIC)
        }

        AsyncFunction("presentAlert") { rawRequest: Map<String, Any?>, promise: expo.modules.kotlin.Promise ->
            val presentationId = rawRequest["presentationId"] as? String
            val title = rawRequest["title"] as? String
            if (presentationId == null || title == null) {
                promise.resolve("unavailable")
                return@AsyncFunction
            }
            @Suppress("UNCHECKED_CAST")
            val theme = MonokThemePayload.fromMap(rawRequest["theme"] as? Map<String, Any?>)
            val request = AlertRequest(
                presentationId = presentationId,
                title = title,
                message = rawRequest["message"] as? String,
                confirmLabel = rawRequest["confirmLabel"] as? String ?: "OK",
                cancelLabel = rawRequest["cancelLabel"] as? String,
                destructive = rawRequest["destructive"] as? Boolean ?: false,
                theme = theme
            )
            MonokAlertService.present(appContext.currentActivity, request) { _, outcome ->
                promise.resolve(outcome.wireName)
            }
        }

        Function("showToast") { id: String, text: String, durationMs: Int ->
            val msg = NativeToastMessage(id = id, text = text, tone = NativeToastTone.NEUTRAL, rawDurationMs = durationMs)
            MonokToastService.showSystemToast(appContext.currentActivity, msg)
        }

        Function("clampDateIso") { valueIso: String, minIso: String?, maxIso: String? ->
            MonokDatePickerService.clampIsoDate(valueIso, minIso, maxIso)
        }

        AsyncFunction("presentDatePicker") { rawRequest: Map<String, Any?>, promise: expo.modules.kotlin.Promise ->
            val presentationId = rawRequest["presentationId"] as? String
            if (presentationId == null) {
                promise.resolve(mapOf("outcome" to "unavailable"))
                return@AsyncFunction
            }
            val modeRaw = (rawRequest["mode"] as? String)?.lowercase() ?: "date"
            val mode = when (modeRaw) {
                "time" -> DatePickerMode.TIME
                "datetime" -> DatePickerMode.DATETIME
                else -> DatePickerMode.DATE
            }
            @Suppress("UNCHECKED_CAST")
            val theme = MonokThemePayload.fromMap(rawRequest["theme"] as? Map<String, Any?>)
            val request = DatePickerRequest(
                presentationId = presentationId,
                mode = mode,
                valueIso = rawRequest["valueIso"] as? String,
                minIso = rawRequest["minIso"] as? String,
                maxIso = rawRequest["maxIso"] as? String,
                title = rawRequest["title"] as? String,
                theme = theme
            )
            MonokDatePickerService.present(appContext.currentActivity, request) { result ->
                when (result) {
                    is DatePickerResult.Selected -> promise.resolve(
                        mapOf("outcome" to "selected", "valueIso" to result.valueIso)
                    )
                    is DatePickerResult.Cancelled -> promise.resolve(mapOf("outcome" to "cancelled"))
                    is DatePickerResult.Unavailable -> promise.resolve(mapOf("outcome" to "unavailable"))
                }
            }
        }

        Function("isAllowedMediaUrl") { url: String ->
            MonokMediaPreviewService.isAllowedMediaUrl(url)
        }

        AsyncFunction("presentShare") { rawRequest: Map<String, Any?>, promise: expo.modules.kotlin.Promise ->
            val presentationId = rawRequest["presentationId"] as? String
            if (presentationId == null) {
                promise.resolve("invalid")
                return@AsyncFunction
            }
            val request = ShareRequest(
                presentationId = presentationId,
                title = rawRequest["title"] as? String,
                text = rawRequest["text"] as? String,
                url = rawRequest["url"] as? String
            )
            MonokShareService.present(appContext.currentActivity, request) { _, outcome ->
                promise.resolve(outcome.wireName)
            }
        }

        Function("clipboardHasString") {
            MonokClipboardService.hasString(appContext.currentActivity)
        }

        Function("clipboardSetString") { rawRequest: Map<String, Any?> ->
            val request = ClipboardWriteRequest(
                presentationId = rawRequest["presentationId"] as? String ?: "clipboard",
                text = rawRequest["text"] as? String ?: "",
                isSensitive = rawRequest["isSensitive"] as? Boolean ?: false,
                localOnly = rawRequest["localOnly"] as? Boolean,
                expiresInSeconds = (rawRequest["expiresInSeconds"] as? Number)?.toDouble(),
                maxUtf8Bytes = (rawRequest["maxUtf8Bytes"] as? Number)?.toInt()
                    ?: ClipboardWriteRequest.DEFAULT_MAX_UTF8_BYTES,
                label = rawRequest["label"] as? String
            )
            val result = MonokClipboardService.setString(appContext.currentActivity, request)
            mapOf(
                "outcome" to result.outcome.wireName,
                "byteLength" to result.byteLength,
                "sensitiveApplied" to result.sensitiveApplied,
                "localOnlyApplied" to result.localOnlyApplied
            )
        }

        Function("clipboardGetString") {
            MonokClipboardService.getString(appContext.currentActivity)
        }

        Function("clipboardClear") {
            MonokClipboardService.clear(appContext.currentActivity)
        }

        Function("biometricCheckAvailability") { allowDeviceFallback: Boolean ->
            val avail = MonokBiometricService.checkAvailability(appContext.currentActivity, allowDeviceFallback)
            mapOf(
                "hasHardware" to avail.hasHardware,
                "isEnrolled" to avail.isEnrolled,
                "reasonIfUnavailable" to avail.reasonIfUnavailable?.wireName
            )
        }

        AsyncFunction("biometricAuthenticate") { rawRequest: Map<String, Any?>, promise: expo.modules.kotlin.Promise ->
            val req = BiometricAuthRequest(
                presentationId = rawRequest["presentationId"] as? String ?: "biometric",
                reason = rawRequest["reason"] as? String ?: "",
                cancelLabel = rawRequest["cancelLabel"] as? String,
                allowDeviceFallback = rawRequest["allowDeviceFallback"] as? Boolean ?: true
            )
            MonokBiometricService.authenticate(appContext.currentActivity, req) { res ->
                promise.resolve(
                    mapOf(
                        "presentationId" to res.presentationId,
                        "success" to res.success,
                        "outcome" to res.outcome.wireName,
                        "shouldRetry" to false
                    )
                )
            }
        }

        AsyncFunction("openExternalUrl") { rawRequest: Map<String, Any?>, promise: expo.modules.kotlin.Promise ->
            @Suppress("UNCHECKED_CAST")
            val domains = rawRequest["allowedDomains"] as? List<String> ?: emptyList()
            val req = OpenUrlRequest(
                url = rawRequest["url"] as? String ?: "",
                allowedDomains = domains,
                allowHttp = rawRequest["allowHttp"] as? Boolean ?: false,
                allowMailtoTel = rawRequest["allowMailtoTel"] as? Boolean ?: false
            )
            promise.resolve(MonokLinkingService.openExternalUrl(appContext.currentActivity, req).wireName)
        }

        Function("getNetworkSnapshot") {
            val snap = MonokNetworkService.currentSnapshot(appContext.currentActivity)
            mapOf(
                "reachability" to snap.reachability.wireName,
                "transport" to snap.transport.wireName,
                "isExpensive" to snap.isExpensive,
                "isConstrained" to snap.isConstrained,
                "shouldDegradeMedia" to snap.shouldDegradeMedia
            )
        }

        Function("activateKeepAwake") { tag: String? ->
            val snap = MonokKeepAwakeService.activate(appContext.currentActivity, tag)
            mapOf("isActive" to snap.isActive, "activeTags" to snap.activeTags)
        }

        Function("deactivateKeepAwake") { tag: String? ->
            val snap = MonokKeepAwakeService.deactivate(appContext.currentActivity, tag)
            mapOf("isActive" to snap.isActive, "activeTags" to snap.activeTags)
        }

        Function("releaseAllKeepAwake") {
            val snap = MonokKeepAwakeService.releaseAll(appContext.currentActivity)
            mapOf("isActive" to snap.isActive, "activeTags" to snap.activeTags)
        }

        Function("getKeepAwakeSnapshot") {
            val snap = MonokKeepAwakeService.snapshot()
            mapOf("isActive" to snap.isActive, "activeTags" to snap.activeTags)
        }

        Function("setOrientationLock") { rawLock: String ->
            val snap = MonokOrientationService.setLock(appContext.currentActivity, OrientationLock.parse(rawLock))
            mapOf("lock" to snap.lock.wireName, "preferenceOnly" to snap.preferenceOnly)
        }

        Function("unlockOrientation") {
            val snap = MonokOrientationService.unlock(appContext.currentActivity)
            mapOf("lock" to snap.lock.wireName, "preferenceOnly" to snap.preferenceOnly)
        }

        Function("getOrientationSnapshot") {
            val snap = MonokOrientationService.snapshot()
            mapOf("lock" to snap.lock.wireName, "preferenceOnly" to snap.preferenceOnly)
        }

        Function("getDevicePowerThermalSnapshot") {
            val snap = MonokDeviceStateService.currentSnapshot(appContext.currentActivity)
            mapOf(
                "isLowPowerMode" to snap.isLowPowerMode,
                "thermalLevel" to snap.thermalLevel.wireName,
                "shouldThrottleMotion" to snap.shouldThrottleMotion,
                "shouldDisableOpticalBlur" to snap.shouldDisableOpticalBlur
            )
        }

        Function("setBrightness") { level: Double ->
            val snap = MonokBrightnessService.saveAndSet(appContext.currentActivity, level.toFloat())
            mapOf(
                "currentLevel" to snap.currentLevel?.toDouble(),
                "savedLevel" to snap.savedLevel?.toDouble(),
                "isOverridden" to snap.isOverridden
            )
        }

        Function("restoreBrightness") {
            val snap = MonokBrightnessService.restore(appContext.currentActivity)
            mapOf(
                "currentLevel" to snap.currentLevel?.toDouble(),
                "savedLevel" to snap.savedLevel?.toDouble(),
                "isOverridden" to snap.isOverridden
            )
        }

        Function("getBrightnessSnapshot") {
            val snap = MonokBrightnessService.snapshot()
            mapOf(
                "currentLevel" to snap.currentLevel?.toDouble(),
                "savedLevel" to snap.savedLevel?.toDouble(),
                "isOverridden" to snap.isOverridden
            )
        }

        Function("getLocaleSnapshot") {
            val snap = MonokLocaleService.currentSnapshot(appContext.currentActivity)
            mapOf(
                "languageTag" to snap.languageTag,
                "languageCode" to snap.languageCode,
                "regionCode" to snap.regionCode,
                "isRTL" to snap.isRTL,
                "uses24HourClock" to snap.uses24HourClock,
                "currencyCode" to snap.currencyCode
            )
        }

        Function("enableScreenSecurity") { tag: String? ->
            val snap = MonokScreenSecurityService.enable(appContext.currentActivity, tag)
            mapOf("isProtected" to snap.isProtected, "activeTags" to snap.activeTags, "isScreenCaptured" to snap.isScreenCaptured)
        }

        Function("disableScreenSecurity") { tag: String? ->
            val snap = MonokScreenSecurityService.disable(appContext.currentActivity, tag)
            mapOf("isProtected" to snap.isProtected, "activeTags" to snap.activeTags, "isScreenCaptured" to snap.isScreenCaptured)
        }

        Function("releaseAllScreenSecurity") {
            val snap = MonokScreenSecurityService.releaseAll(appContext.currentActivity)
            mapOf("isProtected" to snap.isProtected, "activeTags" to snap.activeTags, "isScreenCaptured" to snap.isScreenCaptured)
        }

        Function("getScreenSecuritySnapshot") {
            val snap = MonokScreenSecurityService.snapshot()
            mapOf("isProtected" to snap.isProtected, "activeTags" to snap.activeTags, "isScreenCaptured" to snap.isScreenCaptured)
        }

        Function("getAppMetaSnapshot") {
            val snap = MonokAppMetaService.currentSnapshot(appContext.currentActivity)
            mapOf(
                "appVersion" to snap.appVersion,
                "buildNumber" to snap.buildNumber,
                "bundleId" to snap.bundleId,
                "installChannel" to snap.installChannel.wireName,
                "isDebugBuild" to snap.isDebugBuild
            )
        }

        Function("getBatterySnapshot") {
            val snap = MonokBatteryService.currentSnapshot(appContext.currentActivity)
            mapOf(
                "levelPercent" to snap.levelPercent,
                "state" to snap.state.wireName,
                "isCharging" to snap.isCharging,
                "isLowBattery" to snap.isLowBattery
            )
        }

        Function("cryptoSha256Hex") { input: String ->
            MonokCryptoService.sha256Hex(input)
        }

        Function("cryptoRandomUuid") {
            MonokCryptoService.randomUuid()
        }

        Function("cryptoRandomHexBytes") { count: Int ->
            MonokCryptoService.randomHexBytes(count)
        }

        Function("getDeviceInfoSnapshot") {
            val snap = MonokDeviceInfoService.currentSnapshot(appContext.currentActivity)
            mapOf(
                "brand" to snap.brand,
                "model" to snap.model,
                "osName" to snap.osName,
                "osVersion" to snap.osVersion,
                "isEmulator" to snap.isEmulator,
                "formFactor" to snap.formFactor.wireName
            )
        }

        Function("getAccessibilitySnapshot") {
            val snap = MonokAccessibilityService.currentSnapshot(appContext.currentActivity)
            mapOf(
                "screenReaderEnabled" to snap.screenReaderEnabled,
                "reduceMotionEnabled" to snap.reduceMotionEnabled,
                "boldTextEnabled" to snap.boldTextEnabled,
                "fontScale" to snap.fontScale.toDouble(),
                "prefersLargeText" to snap.prefersLargeText
            )
        }

        Function("getKeyboardInsetSnapshot") {
            val snap = MonokKeyboardService.currentSnapshot(appContext.currentActivity)
            mapOf(
                "isVisible" to snap.isVisible,
                "heightPx" to snap.heightPx,
                "animationDurationMs" to snap.animationDurationMs
            )
        }

        Function("getPermissionStatus") { rawCapability: String ->
            val cap = MonokPermissionCapability.parse(rawCapability)
                ?: return@Function mapOf(
                    "capability" to rawCapability,
                    "state" to MonokPermissionState.UNAVAILABLE.wireName,
                    "canRequestPrompt" to false,
                    "shouldOpenSettings" to false
                )
            val snap = MonokPermissionStatusService.status(appContext.currentActivity, cap)
            mapOf(
                "capability" to snap.capability.wireName,
                "state" to snap.state.wireName,
                "canRequestPrompt" to snap.canRequestPrompt,
                "shouldOpenSettings" to snap.shouldOpenSettings
            )
        }

        Function("parseDeepLink") { rawUrl: String, allowedSchemes: List<String>? ->
            val parsed = MonokDeepLinkParserService.parse(
                rawUrl = rawUrl,
                allowedSchemes = allowedSchemes ?: listOf("monok", "https")
            )
            mapOf(
                "isValid" to parsed.isValid,
                "scheme" to parsed.scheme,
                "host" to parsed.host,
                "path" to parsed.path,
                "query" to parsed.query,
                "rejectionReason" to parsed.rejectionReason
            )
        }

        Function("validateStorageEnvelope") { key: String, payload: String, expiresAtEpochMs: Double?, maxUtf8Bytes: Int? ->
            val check = MonokStorageEnvelopeService.validate(
                key = key,
                payload = payload,
                expiresAtEpochMs = expiresAtEpochMs,
                maxUtf8Bytes = maxUtf8Bytes ?: MonokStorageEnvelopeService.DEFAULT_MAX_UTF8_BYTES
            )
            mapOf(
                "isValid" to check.isValid,
                "key" to check.key,
                "byteLength" to check.byteLength,
                "isExpired" to check.isExpired,
                "rejectionReason" to check.rejectionReason
            )
        }

        Function("computeContrastRatio") { fgHex: String, bgHex: String ->
            val report = MonokContrastService.contrastRatio(fgHex, bgHex) ?: return@Function null
            mapOf(
                "ratio" to report.ratio,
                "meetsAA" to report.meetsAA,
                "meetsAALarge" to report.meetsAALarge,
                "meetsAAA" to report.meetsAAA
            )
        }

        Function("parseIsoDate") { raw: String ->
            val parsed = MonokDateFormatService.parseIsoDate(raw)
            mapOf(
                "isValid" to parsed.isValid,
                "year" to parsed.year,
                "month" to parsed.month,
                "day" to parsed.day,
                "canonical" to parsed.canonical
            )
        }

        Function("maskPrivacyValue") { kind: String, raw: String ->
            when (kind) {
                "last4" -> MonokPrivacyMaskService.maskLast4(raw)
                "email" -> MonokPrivacyMaskService.maskEmail(raw)
                else -> MonokPrivacyMaskService.maskSecret(raw)
            }
        }

        Function("sanitizeFilename") { raw: String, fallback: String? ->
            MonokSlugService.sanitizeFilename(raw, fallback ?: "export")
        }

        Function("escapeCsvCell") { raw: String, neutralizeFormulas: Boolean? ->
            MonokCsvEscapeService.escapeCell(raw, neutralizeFormulas ?: true)
        }

        Function("formatDurationMs") { valueMs: Double, maxUnits: Int?, compact: Boolean? ->
            MonokDurationService.formatMs(valueMs, maxUnits ?: 2, compact ?: true)
        }

        Function("compareSemver2") { lhs: String, rhs: String ->
            MonokSemverService.compare(lhs, rhs)
        }

        Function("parseRetryAfterSeconds") { raw: String, maxSeconds: Int? ->
            MonokRetryAfterService.parseDeltaSeconds(raw, maxSeconds ?: 86_400)
        }

        Function("parseJsonPointer") { pointer: String ->
            MonokJsonPointerService.parse(pointer)
        }

        Function("encodeBase64UrlUtf8") { raw: String ->
            MonokBase64UrlService.encodeUtf8(raw)
        }

        Function("parseCacheControlMaxAge") { headerValue: String ->
            MonokHttpHeaderService.parseCacheControlMaxAge(headerValue)
        }

        Function("matchesIfNoneMatch") { header: String, currentETag: String ->
            MonokETagService.matchesIfNoneMatch(header, currentETag)
        }

        Function("isSafeInlineMime") { raw: String ->
            MonokMimeService.isSafeInline(raw)
        }

        Function("negotiateLanguage") { header: String, supported: List<String>, fallback: String? ->
            MonokAcceptLanguageService.negotiate(header, supported, fallback)
        }

        Function("isAllowedOrigin") { candidate: String, allowlist: List<String> ->
            MonokOriginService.isAllowed(candidate, allowlist)
        }

        Function("isStrictSafeCsp") { header: String ->
            MonokCspPolicyService.isStrictSafe(header)
        }

        Function("parseByteRange") { header: String, totalLength: Double ->
            val r = MonokRangeHeaderService.parse(header, totalLength.toLong()) ?: return@Function null
            mapOf("start" to r.start, "end" to r.end, "length" to r.length, "contentRange" to r.contentRange)
        }

        Function("getNextLinkUrl") { header: String ->
            MonokLinkHeaderService.nextPageUrl(header)
        }

        Function("negotiateEncoding") { header: String, supported: List<String> ->
            MonokEncodingService.negotiate(header, supported)
        }

        Function("isHstsPreloadEligible") { header: String ->
            MonokHstsService.isPreloadEligible(header)
        }

        Function("mergeVaryHeaders") { first: String, second: String ->
            MonokVaryService.merge(first, second)
        }

        Function("isRetryableHttpStatus") { code: Int ->
            MonokHttpStatusService.isRetryable(code)
        }
    }
}
