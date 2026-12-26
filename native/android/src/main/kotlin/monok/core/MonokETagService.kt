package monok.core

data class MonokParsedETag(
    val opaqueTag: String,
    val isWeak: Boolean
)

/**
 * Pure JVM-testable RFC 9110 Section 8.8.3 / 13.1.2 ETag parser & If-None-Match weak matcher
 * (#40 milestone) mirroring iOS `MonokETagService`. Zero AndroidX/RN/UTS imports.
 */
object MonokETagService {
    fun parse(raw: String): MonokParsedETag? {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) return null
        var isWeak = false
        var slice = trimmed
        if (slice.startsWith("W/")) {
            isWeak = true
            slice = slice.substring(2)
        }
        if (slice.length < 2 || !slice.startsWith("\"") || !slice.endsWith("\"")) return null
        val inner = slice.substring(1, slice.length - 1)
        for (ch in inner) {
            val code = ch.code
            if (code == 0x22 || code == 0x5C || code < 0x21 || code == 0x7F) return null
        }
        return MonokParsedETag(opaqueTag = inner, isWeak = isWeak)
    }

    fun matchesWeak(a: String, b: String): Boolean {
        val pa = parse(a) ?: return false
        val pb = parse(b) ?: return false
        return pa.opaqueTag == pb.opaqueTag
    }

    fun matchesIfNoneMatch(header: String, currentETag: String): Boolean {
        val h = header.trim()
        if (h == "*") return true
        val current = parse(currentETag) ?: return false
        for (part in h.split(',')) {
            val candidate = parse(part)
            if (candidate != null && candidate.opaqueTag == current.opaqueTag) return true
        }
        return false
    }
}
