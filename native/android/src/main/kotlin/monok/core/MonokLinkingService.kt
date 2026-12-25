package monok.core

import android.content.Context
import android.content.Intent
import android.net.Uri
import java.net.URI

enum class LinkingOutcome(val wireName: String) {
    OPENED("opened"),
    BLOCKED_SCHEME("blocked_scheme"),
    BLOCKED_HOST("blocked_host"),
    INVALID_URL("invalid_url"),
    UNAVAILABLE("unavailable")
}

data class OpenUrlRequest(
    val url: String,
    val allowedDomains: List<String> = emptyList(),
    val allowHttp: Boolean = false,
    val allowMailtoTel: Boolean = false
) {
    companion object {
        const val MAX_URL_LENGTH: Int = 2048
    }
}

/**
 * Pure JVM-testable allowlist matcher mirroring iOS `MonokLinkingService.hostMatchesAllowlist`.
 * Blocks suffix spoofing (e.g. `evil-monok.ui` does NOT match `*.monok.ui`).
 */
fun hostMatchesAllowlist(host: String, allowlist: List<String>): Boolean {
    if (allowlist.isEmpty()) return true
    val normalizedHost = host.lowercase()
    for (rawPattern in allowlist) {
        val pattern = rawPattern.trim().lowercase()
        if (pattern.isEmpty()) continue
        if (pattern.startsWith("*.")) {
            val base = pattern.substring(2)
            if (base.isNotEmpty() && (normalizedHost == base || normalizedHost.endsWith(".$base"))) {
                return true
            }
        } else if (normalizedHost == pattern) {
            return true
        }
    }
    return false
}

fun validateExternalUrl(request: OpenUrlRequest): LinkingOutcome {
    val trimmed = request.url.trim()
    if (trimmed.isEmpty() || trimmed.length > OpenUrlRequest.MAX_URL_LENGTH) {
        return LinkingOutcome.INVALID_URL
    }
    if (trimmed.any { it.code < 0x20 || it.code == 0x7F }) {
        return LinkingOutcome.INVALID_URL
    }
    val uri = try {
        URI(trimmed)
    } catch (_: Throwable) {
        return LinkingOutcome.INVALID_URL
    }
    val scheme = uri.scheme?.lowercase() ?: return LinkingOutcome.INVALID_URL
    if (scheme == "mailto" || scheme == "tel") {
        return if (request.allowMailtoTel) LinkingOutcome.OPENED else LinkingOutcome.BLOCKED_SCHEME
    }
    if (scheme != "https" && !(request.allowHttp && scheme == "http")) {
        return LinkingOutcome.BLOCKED_SCHEME
    }
    if (!uri.userInfo.isNullOrEmpty()) {
        return LinkingOutcome.INVALID_URL
    }
    val host = uri.host?.takeIf { it.isNotBlank() } ?: return LinkingOutcome.INVALID_URL
    if (!hostMatchesAllowlist(host, request.allowedDomains)) {
        return LinkingOutcome.BLOCKED_HOST
    }
    return LinkingOutcome.OPENED
}

/**
 * Platform-native Android safe external link opener (`Intent.ACTION_VIEW` with `CATEGORY_BROWSABLE`).
 * Zero AndroidX, React Native, or uni-app UTS imports.
 */
object MonokLinkingService {
    fun openExternalUrl(context: Context?, request: OpenUrlRequest): LinkingOutcome {
        val check = validateExternalUrl(request)
        if (check != LinkingOutcome.OPENED) return check
        if (context == null) return LinkingOutcome.UNAVAILABLE
        return try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(request.url.trim())).apply {
                addCategory(Intent.CATEGORY_BROWSABLE)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            LinkingOutcome.OPENED
        } catch (_: Throwable) {
            LinkingOutcome.UNAVAILABLE
        }
    }
}
