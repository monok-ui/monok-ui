package monok.core

data class MonokAcceptLanguageRange(
    val tag: String,
    val quality: Double
)

/**
 * Pure JVM-testable RFC 9110 Section 12.5.4 `Accept-Language` parser & negotiator (#42)
 * mirroring iOS `MonokAcceptLanguageService`. Zero AndroidX/RN/UTS imports.
 */
object MonokAcceptLanguageService {
    private val tagRegex = Regex("^(?:\\*|[a-zA-Z]{1,8}(?:-[a-zA-Z0-9]{1,8})*)$")
    private val qRegex = Regex("^(?:0(?:\\.\\d{0,3})?|1(?:\\.0{0,3})?)$")

    fun parse(header: String): List<MonokAcceptLanguageRange> {
        val trimmed = header.trim()
        if (trimmed.isEmpty()) return emptyList()
        val parsed = mutableListOf<Pair<MonokAcceptLanguageRange, Int>>()
        trimmed.split(',').forEachIndexed { idx, rawItem ->
            val s = rawItem.trim()
            if (s.isEmpty()) return@forEachIndexed
            val parts = s.split(';')
            val tag = parts[0].trim().lowercase()
            if (!tagRegex.matches(tag)) return@forEachIndexed
            var quality = 1.0
            var valid = true
            for (i in 1 until parts.size) {
                val p = parts[i].trim()
                if (p.isEmpty()) continue
                val eq = p.indexOf('=')
                if (eq <= 0) {
                    valid = false
                    break
                }
                val k = p.substring(0, eq).trim().lowercase()
                val v = p.substring(eq + 1).trim()
                if (k == "q") {
                    if (!qRegex.matches(v)) {
                        valid = false
                        break
                    }
                    quality = v.toDouble()
                }
            }
            if (valid) {
                parsed.add(MonokAcceptLanguageRange(tag, quality) to idx)
            }
        }
        return parsed
            .sortedWith(compareByDescending<Pair<MonokAcceptLanguageRange, Int>> { it.first.quality }.thenBy { it.second })
            .map { it.first }
    }

    private fun matchScore(candidate: String, rangeTag: String): Int {
        if (rangeTag == candidate) return 3
        if (rangeTag == "*") return 1
        if (candidate.startsWith("$rangeTag-") || rangeTag.startsWith("$candidate-")) return 2
        return 0
    }

    fun negotiate(header: String, supported: List<String>, fallback: String? = null): String? {
        if (supported.isEmpty()) return fallback
        val ranges = parse(header)
        if (ranges.isEmpty()) return fallback ?: supported[0]
        val excluded = ranges.filter { it.quality == 0.0 }.map { it.tag }.toSet()
        val accepted = ranges.filter { it.quality > 0.0 }
        var bestLang: String? = null
        var bestQ = -1.0
        var bestSpec = -1
        for (cand in supported) {
            val lower = cand.trim().lowercase()
            if (lower.isEmpty()) continue
            if (lower in excluded) continue
            val base = lower.substringBefore('-')
            if (base in excluded && accepted.none { it.tag == lower }) continue
            for (r in accepted) {
                if (r.tag == "*" && "*" in excluded) continue
                val spec = matchScore(lower, r.tag)
                if (spec == 0) continue
                if (r.quality > bestQ || (r.quality == bestQ && spec > bestSpec)) {
                    bestQ = r.quality
                    bestSpec = spec
                    bestLang = cand
                }
            }
        }
        return bestLang ?: fallback
    }
}
