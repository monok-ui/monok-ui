package monok.core

/**
 * Pure JVM-testable W3C CSP Level 3 directive parser & strict-safety auditor (#44)
 * mirroring iOS `MonokCspPolicyService`. Zero AndroidX/RN/UTS imports.
 */
object MonokCspPolicyService {
    private val nameRegex = Regex("^[a-z0-9-]+$")
    private val wsRegex = Regex("\\s+")

    private fun hasControlChars(s: String): Boolean =
        s.any { it == '\r' || it == '\n' || it == '\u0000' || it == '\u007f' }

    fun auditFindings(header: String): List<String> {
        if (hasControlChars(header)) return listOf("missing-default-src")
        val seen = mutableSetOf<String>()
        val map = mutableMapOf<String, List<String>>()
        val findings = mutableListOf<String>()

        for (rawPart in header.split(';')) {
            val trimmed = rawPart.trim()
            if (trimmed.isEmpty()) continue
            val tokens = trimmed.split(wsRegex)
            val name = tokens[0].lowercase()
            if (!nameRegex.matches(name)) continue
            if (!seen.add(name)) {
                findings.add("duplicate-directive")
                continue
            }
            map[name] = tokens.drop(1).map { it.lowercase() }
        }

        if ("default-src" !in map) {
            findings.add("missing-default-src")
        }
        val scriptValues = map["script-src"] ?: map["default-src"]
        if (scriptValues != null) {
            if ("'unsafe-inline'" in scriptValues) findings.add("unsafe-inline-script")
            if ("'unsafe-eval'" in scriptValues) findings.add("unsafe-eval-script")
            if ("*" in scriptValues) findings.add("wildcard-script")
            if ("data:" in scriptValues) findings.add("data-script")
        }
        return findings
    }

    fun isStrictSafe(header: String): Boolean = auditFindings(header).isEmpty()
}
