package monok.core

data class MonokParsedMimeType(
    val type: String,
    val subtype: String,
    val essence: String,
    val charset: String?,
    val isSafeInline: Boolean
)

/**
 * Pure JVM-testable RFC 9110 Section 8.3.1 Media Type parser & active-content inline guard (#41)
 * mirroring iOS `MonokMimeService`. Zero AndroidX/RN/UTS imports.
 */
object MonokMimeService {
    private val unsafeInline = setOf(
        "text/html",
        "text/javascript",
        "text/xml",
        "application/javascript",
        "application/x-javascript",
        "application/xhtml+xml",
        "application/xml",
        "image/svg+xml"
    )

    private const val TOKEN_SYMBOLS = "!#$&^_.+-"

    private fun isValidToken(s: String): Boolean {
        if (s.isEmpty()) return false
        return s.all { (it in '0'..'9') || (it in 'a'..'z') || (it in 'A'..'Z') || it in TOKEN_SYMBOLS }
    }

    fun parse(raw: String): MonokParsedMimeType? {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) return null
        val segments = trimmed.split(';')
        val essenceRaw = segments[0].trim().lowercase()
        val parts = essenceRaw.split('/')
        if (parts.size != 2) return null
        val type = parts[0].trim()
        val subtype = parts[1].trim()
        if (!isValidToken(type) || !isValidToken(subtype)) return null

        var charset: String? = null
        for (i in 1 until segments.size) {
            val item = segments[i].trim()
            val eq = item.indexOf('=')
            if (eq <= 0) continue
            val key = item.substring(0, eq).trim().lowercase()
            var value = item.substring(eq + 1).trim()
            if (value.length >= 2 && value.startsWith("\"") && value.endsWith("\"")) {
                value = value.substring(1, value.length - 1).trim()
            }
            if (key == "charset" && value.isNotEmpty()) {
                charset = value.lowercase()
            }
        }

        val essence = "$type/$subtype"
        return MonokParsedMimeType(
            type = type,
            subtype = subtype,
            essence = essence,
            charset = charset,
            isSafeInline = essence !in unsafeInline
        )
    }

    fun isSafeInline(raw: String): Boolean = parse(raw)?.isSafeInline ?: false
}
