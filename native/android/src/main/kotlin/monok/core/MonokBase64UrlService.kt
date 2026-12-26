package monok.core

import java.nio.charset.StandardCharsets
import java.util.Base64

/**
 * Pure JVM-testable RFC 4648 Section 5 Base64URL UTF-8 encoder/decoder mirroring iOS
 * `MonokBase64UrlService`. Uses `java.util.Base64` (Android API 26+ / JDK 8+), zero AndroidX/RN/UTS imports.
 */
object MonokBase64UrlService {
    fun encodeUtf8(raw: String): String {
        val bytes = raw.toByteArray(StandardCharsets.UTF_8)
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)
    }

    fun decodeUtf8(encoded: String): String? {
        if (encoded.isEmpty()) return ""
        if (encoded.length % 4 == 1) return null
        return try {
            val bytes = Base64.getUrlDecoder().decode(encoded)
            String(bytes, StandardCharsets.UTF_8)
        } catch (_: IllegalArgumentException) {
            null
        }
    }
}
