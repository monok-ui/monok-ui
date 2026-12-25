package monok.core

import android.content.Context
import android.hardware.biometrics.BiometricManager
import android.hardware.biometrics.BiometricPrompt
import android.os.Build
import android.os.CancellationSignal

enum class BiometricOutcome(val wireName: String) {
    AUTHENTICATED("authenticated"),
    USER_CANCEL("user_cancel"),
    USER_FALLBACK("user_fallback"),
    LOCKOUT("lockout"),
    LOCKOUT_PERMANENT("lockout_permanent"),
    NOT_ENROLLED("not_enrolled"),
    NO_HARDWARE("no_hardware"),
    PASSCODE_NOT_SET("passcode_not_set"),
    INVALID_REQUEST("invalid_request"),
    UNAVAILABLE("unavailable")
}

data class BiometricAuthRequest(
    val presentationId: String = "biometric",
    val reason: String,
    val cancelLabel: String? = null,
    val allowDeviceFallback: Boolean = true
) {
    val isValid: Boolean
        get() = reason.trim().isNotEmpty()
}

data class BiometricAvailability(
    val hasHardware: Boolean,
    val isEnrolled: Boolean,
    val reasonIfUnavailable: BiometricOutcome? = null
) {
    val isReady: Boolean
        get() = hasHardware && isEnrolled && reasonIfUnavailable == null
}

data class BiometricAuthResult(
    val presentationId: String,
    val success: Boolean,
    val outcome: BiometricOutcome,
    val shouldRetry: Boolean = false
)

/**
 * Pure JVM-testable mapper mirroring iOS `MonokBiometricService.mapLAErrorCode`.
 * Uses numeric Android `BiometricPrompt` / `BiometricManager` constants directly so
 * callers avoid pulling in AndroidX dependencies inside `monok.core`.
 */
fun mapAndroidBiometricErrorCode(errorCode: Int): BiometricOutcome {
    return when (errorCode) {
        1 -> BiometricOutcome.NO_HARDWARE          // BIOMETRIC_ERROR_HW_UNAVAILABLE
        7 -> BiometricOutcome.LOCKOUT              // BIOMETRIC_ERROR_LOCKOUT
        9 -> BiometricOutcome.LOCKOUT_PERMANENT    // BIOMETRIC_ERROR_LOCKOUT_PERMANENT
        10 -> BiometricOutcome.USER_CANCEL         // BIOMETRIC_ERROR_USER_CANCELED
        11 -> BiometricOutcome.NOT_ENROLLED        // BIOMETRIC_ERROR_NO_BIOMETRICS
        12 -> BiometricOutcome.NO_HARDWARE         // BIOMETRIC_ERROR_HW_NOT_PRESENT
        13 -> BiometricOutcome.USER_FALLBACK       // BIOMETRIC_ERROR_NEGATIVE_BUTTON
        14 -> BiometricOutcome.PASSCODE_NOT_SET    // BIOMETRIC_ERROR_NO_DEVICE_CREDENTIAL
        else -> BiometricOutcome.UNAVAILABLE
    }
}

fun validateBiometricRequest(request: BiometricAuthRequest): BiometricAuthResult? {
    if (!request.isValid) {
        return BiometricAuthResult(
            presentationId = request.presentationId,
            success = false,
            outcome = BiometricOutcome.INVALID_REQUEST
        )
    }
    return null
}

/**
 * Platform-native Android `BiometricManager` / `BiometricPrompt` service (API 28+/29+).
 * Zero AndroidX, React Native, or uni-app UTS imports.
 */
object MonokBiometricService {
    fun checkAvailability(context: Context?, allowDeviceFallback: Boolean = true): BiometricAvailability {
        if (context == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            return BiometricAvailability(
                hasHardware = false,
                isEnrolled = false,
                reasonIfUnavailable = BiometricOutcome.UNAVAILABLE
            )
        }
        val bm = context.getSystemService(BiometricManager::class.java)
            ?: return BiometricAvailability(false, false, BiometricOutcome.NO_HARDWARE)

        val status = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val authenticators = if (allowDeviceFallback) {
                BiometricManager.Authenticators.BIOMETRIC_STRONG or
                    BiometricManager.Authenticators.DEVICE_CREDENTIAL
            } else {
                BiometricManager.Authenticators.BIOMETRIC_STRONG
            }
            bm.canAuthenticate(authenticators)
        } else {
            @Suppress("DEPRECATION")
            bm.canAuthenticate()
        }

        return when (status) {
            BiometricManager.BIOMETRIC_SUCCESS ->
                BiometricAvailability(hasHardware = true, isEnrolled = true)
            BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED ->
                BiometricAvailability(true, false, BiometricOutcome.NOT_ENROLLED)
            BiometricManager.BIOMETRIC_ERROR_NO_HARDWARE,
            BiometricManager.BIOMETRIC_ERROR_HW_UNAVAILABLE ->
                BiometricAvailability(false, false, BiometricOutcome.NO_HARDWARE)
            else ->
                BiometricAvailability(false, false, BiometricOutcome.UNAVAILABLE)
        }
    }

    fun authenticate(
        context: Context?,
        request: BiometricAuthRequest,
        completion: (BiometricAuthResult) -> Unit
    ) {
        validateBiometricRequest(request)?.let {
            completion(it)
            return
        }
        if (context == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            completion(BiometricAuthResult(request.presentationId, false, BiometricOutcome.UNAVAILABLE))
            return
        }
        val avail = checkAvailability(context, request.allowDeviceFallback)
        if (!avail.isReady) {
            completion(
                BiometricAuthResult(
                    request.presentationId,
                    false,
                    avail.reasonIfUnavailable ?: BiometricOutcome.UNAVAILABLE
                )
            )
            return
        }
        try {
            val builder = BiometricPrompt.Builder(context)
                .setTitle(request.reason)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R && request.allowDeviceFallback) {
                builder.setAllowedAuthenticators(
                    BiometricManager.Authenticators.BIOMETRIC_STRONG or
                        BiometricManager.Authenticators.DEVICE_CREDENTIAL
                )
            } else {
                builder.setNegativeButton(
                    request.cancelLabel ?: "Cancel",
                    context.mainExecutor
                ) { _, _ ->
                    completion(
                        BiometricAuthResult(
                            request.presentationId,
                            false,
                            BiometricOutcome.USER_CANCEL
                        )
                    )
                }
            }
            val prompt = builder.build()
            prompt.authenticate(
                CancellationSignal(),
                context.mainExecutor,
                object : BiometricPrompt.AuthenticationCallback() {
                    override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult?) {
                        completion(
                            BiometricAuthResult(
                                request.presentationId,
                                true,
                                BiometricOutcome.AUTHENTICATED
                            )
                        )
                    }

                    override fun onAuthenticationError(errorCode: Int, errString: CharSequence?) {
                        completion(
                            BiometricAuthResult(
                                request.presentationId,
                                false,
                                mapAndroidBiometricErrorCode(errorCode)
                            )
                        )
                    }
                }
            )
        } catch (_: Throwable) {
            completion(BiometricAuthResult(request.presentationId, false, BiometricOutcome.UNAVAILABLE))
        }
    }
}
