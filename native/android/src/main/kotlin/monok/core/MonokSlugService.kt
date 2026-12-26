package monok.core

/**
 * Pure JVM-testable URL slug & cross-OS safe filename sanitizer mirroring iOS
 * `MonokSlugService`. Zero AndroidX, RN, or UTS imports.
 */
object MonokSlugService {
    private val windowsReserved = setOf(
        "con", "prn", "aux", "nul",
        "com1", "com2", "com3", "com4", "com5", "com6", "com7", "com8", "com9",
        "lpt1", "lpt2", "lpt3", "lpt4", "lpt5", "lpt6", "lpt7", "lpt8", "lpt9"
    )
    private val forbiddenChars = setOf('/', '\\', ':', '*', '?', '"', '<', '>', '|')

    fun slugify(raw: String, maxLength: Int = 64): String {
        val cap = maxOf(1, maxLength)
        val sb = StringBuilder()
        var prevDash = false
        for (ch in raw.lowercase()) {
            if (ch in 'a'..'z' || ch in '0'..'9') {
                sb.append(ch)
                prevDash = false
            } else if (!prevDash && sb.isNotEmpty()) {
                sb.append('-')
                prevDash = true
            }
        }
        var res = sb.toString().trimEnd('-')
        if (res.length > cap) res = res.take(cap).trimEnd('-')
        return res
    }

    fun sanitizeFilename(raw: String, fallback: String = "export"): String {
        val filtered = raw.trim().filter { ch ->
            ch !in forbiddenChars && ch.code >= 0x20 && ch.code != 0x7f
        }
        var cleaned = filtered.trimEnd('.', ' ')
        if (cleaned.isEmpty()) cleaned = fallback
        val stem = cleaned.substringBefore('.').lowercase()
        if (stem in windowsReserved) cleaned = "_$cleaned"
        return if (cleaned.length > 120) cleaned.take(120) else cleaned
    }
}
