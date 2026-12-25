package monok.core

import android.content.ClipData
import android.content.ClipDescription
import android.content.ClipboardManager
import android.content.Context
import android.os.Build
import android.os.PersistableBundle

enum class ClipboardOutcome(val wireName: String) {
    OK("ok"),
    EMPTY("empty"),
    PAYLOAD_TOO_LARGE("payload_too_large"),
    INVALID_EXPIRATION("invalid_expiration"),
    UNAVAILABLE("unavailable")
}

data class ClipboardWriteRequest(
    val presentationId: String = "clipboard",
    val text: String,
    val isSensitive: Boolean = false,
    val localOnly: Boolean? = null,
    val expiresInSeconds: Double? = null,
    val maxUtf8Bytes: Int = DEFAULT_MAX_UTF8_BYTES,
    val label: String? = null
) {
    val effectiveLocalOnly: Boolean
        get() = localOnly ?: isSensitive

    companion object {
        const val DEFAULT_MAX_UTF8_BYTES: Int = 1_048_576
        const val MAX_EXPIRATION_SECONDS: Double = 604_800.0 // 7 days
    }
}

data class ClipboardWriteResult(
    val outcome: ClipboardOutcome,
    val byteLength: Int = 0,
    val sensitiveApplied: Boolean = false,
    val localOnlyApplied: Boolean = false
)

/**
 * Pure JVM-testable validator matching Swift `MonokClipboardService.validateWrite`.
 */
fun validateClipboardWrite(request: ClipboardWriteRequest): ClipboardWriteResult {
    val ttl = request.expiresInSeconds
    if (ttl != null) {
        if (!ttl.isFinite() || ttl <= 0.0 || ttl > ClipboardWriteRequest.MAX_EXPIRATION_SECONDS) {
            return ClipboardWriteResult(outcome = ClipboardOutcome.INVALID_EXPIRATION)
        }
    }
    val byteLength = request.text.toByteArray(Charsets.UTF_8).size
    if (byteLength == 0) {
        return ClipboardWriteResult(outcome = ClipboardOutcome.EMPTY)
    }
    val safeLimit = if (request.maxUtf8Bytes > 0) {
        request.maxUtf8Bytes
    } else {
        ClipboardWriteRequest.DEFAULT_MAX_UTF8_BYTES
    }
    if (byteLength > safeLimit) {
        return ClipboardWriteResult(
            outcome = ClipboardOutcome.PAYLOAD_TOO_LARGE,
            byteLength = byteLength
        )
    }
    return ClipboardWriteResult(
        outcome = ClipboardOutcome.OK,
        byteLength = byteLength,
        sensitiveApplied = request.isSensitive,
        localOnlyApplied = request.effectiveLocalOnly
    )
}

/**
 * Data-driven native Android ClipboardManager service with Android 13+ `EXTRA_IS_SENSITIVE` masking
 * and silent `hasString()` MIME inspection. Zero React Native or uni-app UTS imports.
 */
object MonokClipboardService {
    private fun manager(context: Context?): ClipboardManager? {
        if (context == null) return null
        return context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
    }

    fun hasString(context: Context?): Boolean {
        val cm = manager(context) ?: return false
        val desc = cm.primaryClipDescription ?: return false
        return cm.hasPrimaryClip() && (
            desc.hasMimeType(ClipDescription.MIMETYPE_TEXT_PLAIN) ||
                desc.hasMimeType(ClipDescription.MIMETYPE_TEXT_HTML)
            )
    }

    fun setString(context: Context?, request: ClipboardWriteRequest): ClipboardWriteResult {
        val validation = validateClipboardWrite(request)
        if (validation.outcome != ClipboardOutcome.OK) {
            return validation
        }
        val cm = manager(context) ?: return ClipboardWriteResult(
            outcome = ClipboardOutcome.UNAVAILABLE,
            byteLength = validation.byteLength
        )
        return try {
            val clip = ClipData.newPlainText(request.label ?: "monok-ui", request.text)
            var sensitiveFlagSet = false
            if (request.isSensitive && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                val extras = PersistableBundle().apply {
                    putBoolean(ClipDescription.EXTRA_IS_SENSITIVE, true)
                }
                clip.description.extras = extras
                sensitiveFlagSet = true
            }
            cm.setPrimaryClip(clip)
            ClipboardWriteResult(
                outcome = ClipboardOutcome.OK,
                byteLength = validation.byteLength,
                sensitiveApplied = sensitiveFlagSet,
                localOnlyApplied = validation.localOnlyApplied
            )
        } catch (_: Throwable) {
            ClipboardWriteResult(
                outcome = ClipboardOutcome.UNAVAILABLE,
                byteLength = validation.byteLength
            )
        }
    }

    fun getString(context: Context?): String? {
        val cm = manager(context) ?: return null
        if (!cm.hasPrimaryClip()) return null
        val item = cm.primaryClip?.getItemAt(0) ?: return null
        return item.coerceToText(context)?.toString()
    }

    fun clear(context: Context?): Boolean {
        val cm = manager(context) ?: return false
        return try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                cm.clearPrimaryClip()
            } else {
                cm.setPrimaryClip(ClipData.newPlainText("", ""))
            }
            true
        } catch (_: Throwable) {
            false
        }
    }
}
