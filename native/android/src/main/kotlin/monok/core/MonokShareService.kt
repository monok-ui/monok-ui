package monok.core

import android.app.Activity
import android.content.Intent
import android.os.Looper
import java.net.URI

enum class ShareOutcome(val wireName: String) {
    SHARED("shared"),
    DISMISSED("dismissed"),
    INVALID("invalid"),
    UNAVAILABLE("unavailable")
}

data class ShareRequest(
    val presentationId: String,
    val title: String? = null,
    val text: String? = null,
    val url: String? = null
)

/**
 * Pure JVM-testable URL & payload validator shared by Android Sharesheet presenter.
 * Restricts URL schemes strictly to `http`/`https` to block `file:`, `javascript:`, `data:`.
 */
fun validateShareUrl(raw: String?): String? {
    val trimmed = raw?.trim().orEmpty()
    if (trimmed.isEmpty()) return null
    return try {
        val uri = URI(trimmed)
        val scheme = uri.scheme?.lowercase() ?: return null
        if ((scheme == "http" || scheme == "https") && !uri.host.isNullOrBlank()) {
            trimmed
        } else {
            null
        }
    } catch (_: Throwable) {
        null
    }
}

fun buildShareBody(request: ShareRequest): String? {
    val parts = mutableListOf<String>()
    val cleanText = request.text?.trim().orEmpty()
    val validUrl = validateShareUrl(request.url)
    if (cleanText.isNotEmpty()) parts.add(cleanText)
    if (validUrl != null) parts.add(validUrl)
    return if (parts.isEmpty()) null else parts.joinToString("\n")
}

/**
 * Data-driven native Android Sharesheet presenter (`Intent.ACTION_SEND`).
 * Zero React Native or uni-app UTS imports.
 */
object MonokShareService {
    fun present(
        activity: Activity?,
        request: ShareRequest,
        completion: (presentationId: String, outcome: ShareOutcome) -> Unit
    ) {
        val body = buildShareBody(request)
        if (body == null) {
            completion(request.presentationId, ShareOutcome.INVALID)
            return
        }
        if (activity == null || activity.isFinishing || activity.isDestroyed) {
            completion(request.presentationId, ShareOutcome.UNAVAILABLE)
            return
        }

        val showBlock = Runnable {
            try {
                val intent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_TEXT, body)
                    if (!request.title.isNullOrBlank()) {
                        putExtra(Intent.EXTRA_SUBJECT, request.title)
                    }
                }
                val chooser = Intent.createChooser(intent, request.title)
                activity.startActivity(chooser)
                completion(request.presentationId, ShareOutcome.SHARED)
            } catch (_: Throwable) {
                completion(request.presentationId, ShareOutcome.UNAVAILABLE)
            }
        }

        if (Looper.myLooper() == Looper.getMainLooper()) {
            showBlock.run()
        } else {
            activity.runOnUiThread(showBlock)
        }
    }
}
