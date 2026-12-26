package monok.core

import java.net.URI
import java.net.URLDecoder

data class ParsedDeepLink(
    val isValid: Boolean,
    val scheme: String,
    val host: String,
    val path: String,
    val query: Map<String, String>,
    val rejectionReason: String?
)

/**
 * Pure JVM-testable safe deep-link URI parser & route validator mirroring iOS
 * `MonokDeepLinkParserService`. Zero AndroidX, Play Core, React Native, or UTS imports.
 */
object MonokDeepLinkParserService {
    fun parse(
        rawUrl: String,
        allowedSchemes: List<String> = listOf("monok", "https")
    ): ParsedDeepLink {
        val trimmed = rawUrl.trim()
        if (trimmed.isEmpty() || trimmed.length > 2048) {
            return ParsedDeepLink(false, "", "", "", emptyMap(), "invalid_length")
        }
        if (trimmed.any { it.code < 0x20 || it.code == 0x7f }) {
            return ParsedDeepLink(false, "", "", "", emptyMap(), "control_char")
        }
        val uri = try {
            URI(trimmed)
        } catch (_: Throwable) {
            return ParsedDeepLink(false, "", "", "", emptyMap(), "invalid_url")
        }
        val scheme = uri.scheme?.lowercase() ?: ""
        if (scheme.isEmpty()) {
            return ParsedDeepLink(false, "", "", "", emptyMap(), "invalid_url")
        }
        if (!uri.userInfo.isNullOrEmpty()) {
            return ParsedDeepLink(false, scheme, "", "", emptyMap(), "credentials_blocked")
        }
        val allowed = allowedSchemes.map { it.trim().lowercase() }.toSet()
        if (scheme !in allowed) {
            return ParsedDeepLink(false, scheme, "", "", emptyMap(), "blocked_scheme")
        }
        val path = uri.path ?: ""
        if (path.split('/').any { it == ".." }) {
            return ParsedDeepLink(false, scheme, (uri.host ?: "").lowercase(), path, emptyMap(), "path_traversal")
        }
        val queryMap = LinkedHashMap<String, String>()
        val rawQuery = uri.rawQuery
        if (!rawQuery.isNullOrEmpty()) {
            for (pair in rawQuery.split('&')) {
                if (pair.isEmpty()) continue
                val eq = pair.indexOf('=')
                if (eq >= 0) {
                    val k = URLDecoder.decode(pair.substring(0, eq), "UTF-8")
                    val v = URLDecoder.decode(pair.substring(eq + 1), "UTF-8")
                    queryMap[k] = v
                } else {
                    queryMap[URLDecoder.decode(pair, "UTF-8")] = ""
                }
            }
        }
        return ParsedDeepLink(
            isValid = true,
            scheme = scheme,
            host = (uri.host ?: "").lowercase(),
            path = if (path.isEmpty()) "/" else path,
            query = queryMap,
            rejectionReason = null
        )
    }
}
