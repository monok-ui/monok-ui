package monok.core

data class MonokSafeOrigin(
    val scheme: String,
    val host: String,
    val port: Int?,
    val canonical: String
)

/**
 * Pure JVM-testable W3C/WHATWG `Origin` triple parser & exact allowlist matcher (#43)
 * mirroring iOS `MonokOriginService`. Zero AndroidX/RN/UTS imports.
 */
object MonokOriginService {
    private val ipv6Regex = Regex("^\\[[0-9a-f:]+\\]$")
    private val hostRegex = Regex("^[a-z0-9-]+(?:\\.[a-z0-9-]+)*$")
    private val originRegex = Regex("^(https?)://(\\[[0-9a-fA-F:]+\\]|[a-zA-Z0-9.-]+)(?::(\\d{1,5}))?$", RegexOption.IGNORE_CASE)

    private fun isValidHost(host: String): Boolean {
        if (host.isEmpty()) return false
        if (host.startsWith("[") && host.endsWith("]")) {
            return host.length > 2 && ipv6Regex.matches(host)
        }
        if (host.startsWith(".") || host.endsWith(".") || host.contains("..")) return false
        return hostRegex.matches(host)
    }

    fun parse(raw: String): MonokSafeOrigin? {
        val trimmed = raw.trim()
        if (trimmed.isEmpty() || trimmed.equals("null", ignoreCase = true)) return null
        val match = originRegex.matchEntire(trimmed) ?: return null
        val scheme = match.groupValues[1].lowercase()
        val host = match.groupValues[2].lowercase()
        if (!isValidHost(host)) return null

        val portRaw = match.groupValues[3]
        val port: Int? = if (portRaw.isEmpty()) {
            null
        } else {
            val p = portRaw.toIntOrNull() ?: return null
            if (p < 1 || p > 65535) return null
            if ((scheme == "http" && p == 80) || (scheme == "https" && p == 443)) null else p
        }

        val canonical = if (port == null) "$scheme://$host" else "$scheme://$host:$port"
        return MonokSafeOrigin(scheme, host, port, canonical)
    }

    fun isAllowed(candidate: String, allowlist: List<String>): Boolean {
        val parsed = parse(candidate) ?: return false
        return allowlist.any { parse(it)?.canonical == parsed.canonical }
    }
}
