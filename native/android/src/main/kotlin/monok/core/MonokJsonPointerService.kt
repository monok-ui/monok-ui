package monok.core

/**
 * Pure JVM-testable RFC 6901 JSON Pointer token escaper/unescaper & prototype-pollution key guard
 * mirroring iOS `MonokJsonPointerService`. Zero AndroidX, RN, or UTS imports.
 */
object MonokJsonPointerService {
    private val forbiddenKeys = setOf("__proto__", "constructor", "prototype")

    fun escapeToken(token: String): String {
        return token.replace("~", "~0").replace("/", "~1")
    }

    fun unescapeToken(token: String): String {
        return token.replace("~1", "/").replace("~0", "~")
    }

    fun isSafeKey(key: String): Boolean {
        return key !in forbiddenKeys
    }

    fun parse(pointer: String): List<String>? {
        if (pointer.isEmpty()) return emptyList()
        if (!pointer.startsWith("/")) return null
        val tokens = pointer.substring(1).split('/').map { unescapeToken(it) }
        if (tokens.any { !isSafeKey(it) }) return null
        return tokens
    }
}
