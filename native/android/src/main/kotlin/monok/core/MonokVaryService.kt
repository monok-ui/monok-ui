package monok.core

/** Pure RFC 9110 §12.5.5 `Vary:` HTTP header parser, normalizer, and merger. */
object MonokVaryService {
    private val TOKEN_CHARS = "!#\$%&'*+-.^_`|~0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz".toSet()

    fun parse(header: String?): List<String>? {
        if (header == null) return null
        for (ch in header) {
            if (ch.code < 0x20 || ch.code == 0x7f) return null
        }
        val trimmed = header.trim()
        if (trimmed.isEmpty()) return emptyList()

        val seen = HashSet<String>()
        val out = ArrayList<String>()
        var wildcard = false

        for (rawPart in trimmed.split(',')) {
            val token = rawPart.trim()
            if (token.isEmpty()) continue
            if (token == "*") {
                wildcard = true
                continue
            }
            if (!token.all { it in TOKEN_CHARS }) return null
            val lower = token.lowercase()
            if (seen.add(lower)) out.add(lower)
        }
        return if (wildcard) listOf("*") else out
    }

    fun merge(first: String?, second: String?): String? {
        val seen = HashSet<String>()
        val out = ArrayList<String>()
        for (entry in listOf(first, second)) {
            if (entry.isNullOrEmpty()) continue
            val parsed = parse(entry) ?: return null
            if (parsed.size == 1 && parsed[0] == "*") return "*"
            for (name in parsed) {
                if (seen.add(name)) out.add(name)
            }
        }
        return out.joinToString(", ")
    }
}
