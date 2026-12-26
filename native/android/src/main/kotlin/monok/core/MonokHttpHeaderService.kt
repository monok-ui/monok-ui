package monok.core

/**
 * Pure JVM-testable RFC 9110 safe HTTP header validator & Cache-Control directive parser
 * mirroring iOS `MonokHttpHeaderService`. Zero AndroidX/RN/UTS imports.
 */
object MonokHttpHeaderService {
    private const val TCHAR_SYMBOLS = "!#$%&'*+-.^_`|~"

    private fun isTchar(ch: Char): Boolean {
        return (ch in '0'..'9') || (ch in 'a'..'z') || (ch in 'A'..'Z') || ch in TCHAR_SYMBOLS
    }

    fun isValidHeaderName(name: String): Boolean {
        if (name.isEmpty()) return false
        return name.all { isTchar(it) }
    }

    fun isValidHeaderValue(value: String): Boolean {
        for (ch in value) {
            val code = ch.code
            if (code == 0x0D || code == 0x0A || code == 0x00) return false
            if ((code < 0x20 && code != 0x09) || code == 0x7F) return false
        }
        return true
    }

    fun parseCacheControlMaxAge(headerValue: String): Int? {
        if (!isValidHeaderValue(headerValue)) return null
        val parts = headerValue.split(',').map { it.trim().lowercase() }
        if (parts.contains("no-store")) return null
        for (part in parts) {
            if (part.startsWith("max-age=")) {
                val raw = part.removePrefix("max-age=")
                if (raw.isEmpty() || !raw.all { it in '0'..'9' }) return null
                return raw.toIntOrNull()
            }
        }
        return null
    }
}
