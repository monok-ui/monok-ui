package monok.core

/**
 * Pure JVM-testable RFC 9110 Section 12.5.3 `Accept-Encoding` negotiator (#47)
 * mirroring iOS `MonokEncodingService`. Zero AndroidX/RN/UTS imports.
 */
object MonokEncodingService {
    private val qRegex = Regex("^(?:0(?:\\.\\d{0,3})?|1(?:\\.0{0,3})?)$")
    private val codingRegex = Regex("^(?:\\*|[a-z0-9-]+)$", RegexOption.IGNORE_CASE)

    fun negotiate(header: String, supported: List<String> = listOf("br", "gzip", "identity")): String? {
        if (supported.isEmpty()) return null
        val trimmed = header.trim()
        if (trimmed.isEmpty()) return "identity"
        if (header.any { it == '\r' || it == '\n' || it == '\u0000' || it == '\u007f' }) return null

        val weights = mutableMapOf<String, Double>()
        for (rawItem in trimmed.split(',')) {
            val item = rawItem.trim()
            if (item.isEmpty()) continue
            val parts = item.split(';')
            val coding = parts[0].trim().lowercase()
            if (!codingRegex.matches(coding)) continue
            var q = 1.0
            var ok = true
            for (i in 1 until parts.size) {
                val p = parts[i].trim()
                if (p.isEmpty()) continue
                val eq = p.indexOf('=')
                if (eq <= 0) { ok = false; break }
                val k = p.substring(0, eq).trim().lowercase()
                val v = p.substring(eq + 1).trim()
                if (k == "q") {
                    if (!qRegex.matches(v)) { ok = false; break }
                    q = v.toDouble()
                }
            }
            if (ok) weights[coding] = q
        }

        var best: String? = null
        var bestQ = -1.0
        val wildQ = weights["*"]
        for (cand in supported) {
            val lower = cand.trim().lowercase()
            if (lower.isEmpty()) continue
            val eff = weights[lower] ?: wildQ ?: if (lower == "identity") 0.0001 else 0.0
            if (eff <= 0.0) continue
            if (eff > bestQ) {
                bestQ = eff
                best = cand
            }
        }
        return best
    }
}
