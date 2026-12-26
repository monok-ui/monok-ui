package monok.core

data class MonokHstsPolicy(
    val maxAge: Long,
    val includeSubDomains: Boolean,
    val preload: Boolean,
    val preloadEligible: Boolean
)

/** Pure RFC 6797 `Strict-Transport-Security` header parser & preload eligibility guard. */
object MonokHstsService {
    private const val PRELOAD_MIN_SECONDS = 31_536_000L

    fun parse(header: String?): MonokHstsPolicy? {
        if (header == null) return null
        for (ch in header) {
            if (ch.code < 0x20 || ch.code == 0x7f) return null
        }
        val trimmed = header.trim()
        if (trimmed.isEmpty()) return null

        var maxAge: Long? = null
        var includeSubDomains = false
        var preload = false
        val seen = HashSet<String>()

        for (rawPart in trimmed.split(';')) {
            val part = rawPart.trim()
            if (part.isEmpty()) continue
            val eq = part.indexOf('=')
            val name = (if (eq == -1) part else part.substring(0, eq)).trim().lowercase()
            if (name.isEmpty() || !seen.add(name)) return null

            when (name) {
                "max-age" -> {
                    if (eq == -1) return null
                    var v = part.substring(eq + 1).trim()
                    if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
                        v = v.substring(1, v.length - 1)
                    }
                    if (v.isEmpty() || !v.all { it in '0'..'9' }) return null
                    val parsed = v.toLongOrNull() ?: return null
                    if (parsed < 0L) return null
                    maxAge = parsed
                }
                "includesubdomains" -> {
                    if (eq != -1) return null
                    includeSubDomains = true
                }
                "preload" -> {
                    if (eq != -1) return null
                    preload = true
                }
            }
        }

        val age = maxAge ?: return null
        return MonokHstsPolicy(
            maxAge = age,
            includeSubDomains = includeSubDomains,
            preload = preload,
            preloadEligible = age >= PRELOAD_MIN_SECONDS && includeSubDomains && preload
        )
    }

    fun isPreloadEligible(header: String?): Boolean = parse(header)?.preloadEligible == true
}
