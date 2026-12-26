package monok.core

data class MonokWebLink(
    val url: String,
    val rel: String,
    val title: String?
)

/**
 * Pure JVM-testable RFC 8288 HTTP `Link:` Web Linking parser (#46)
 * mirroring iOS `MonokLinkHeaderService`. Zero AndroidX/RN/UTS imports.
 */
object MonokLinkHeaderService {
    private val wsRegex = Regex("\\s+")

    private fun splitQuoteAware(input: String, delimiter: Char): List<String> {
        val out = mutableListOf<String>()
        val buf = StringBuilder()
        var inQuotes = false
        var escaped = false
        for (ch in input) {
            if (escaped) {
                buf.append(ch)
                escaped = false
                continue
            }
            if (ch == '\\' && inQuotes) {
                buf.append(ch)
                escaped = true
                continue
            }
            if (ch == '"') inQuotes = !inQuotes
            if (ch == delimiter && !inQuotes) {
                out.add(buf.toString())
                buf.setLength(0)
            } else {
                buf.append(ch)
            }
        }
        out.add(buf.toString())
        return out
    }

    private fun unquote(raw: String): String {
        val s = raw.trim()
        if (s.length >= 2 && s.startsWith("\"") && s.endsWith("\"")) {
            return s.substring(1, s.length - 1)
                .replace("\\\"", "\"")
                .replace("\\\\", "\\")
        }
        return s
    }

    private fun isBlockedUrl(url: String): Boolean {
        val lower = url.lowercase()
        return lower.startsWith("javascript:") || lower.startsWith("data:") || lower.startsWith("vbscript:")
    }

    fun parse(header: String): List<MonokWebLink> {
        if (header.any { it == '\r' || it == '\n' || it == '\u0000' || it == '\u007f' }) {
            return emptyList()
        }
        val results = mutableListOf<MonokWebLink>()
        for (rawEntry in splitQuoteAware(header, ',')) {
            val entry = rawEntry.trim()
            if (entry.isEmpty()) continue
            val sections = splitQuoteAware(entry, ';')
            val urlPart = sections[0].trim()
            if (!urlPart.startsWith("<") || !urlPart.endsWith(">")) continue
            val url = urlPart.substring(1, urlPart.length - 1).trim()
            if (url.isEmpty() || isBlockedUrl(url)) continue
            var rel = ""
            var title: String? = null
            for (i in 1 until sections.size) {
                val seg = sections[i].trim()
                val eq = seg.indexOf('=')
                if (eq <= 0) continue
                val key = seg.substring(0, eq).trim().lowercase()
                val valStr = unquote(seg.substring(eq + 1))
                if (key == "rel") rel = valStr.lowercase()
                else if (key == "title" && valStr.isNotEmpty()) title = valStr
            }
            if (rel.isEmpty()) continue
            for (singleRel in rel.split(wsRegex).filter { it.isNotEmpty() }) {
                results.add(MonokWebLink(url, singleRel, title))
            }
        }
        return results
    }

    fun nextPageUrl(header: String): String? = parse(header).firstOrNull { it.rel == "next" }?.url
}
