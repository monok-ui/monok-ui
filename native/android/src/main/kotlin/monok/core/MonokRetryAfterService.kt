package monok.core

/**
 * Pure JVM-testable RFC 9110 `Retry-After` `delta-seconds` parser mirroring iOS
 * `MonokRetryAfterService`. Zero AndroidX, RN, or UTS imports.
 */
object MonokRetryAfterService {
    fun parseDeltaSeconds(raw: String, maxSeconds: Int = 86_400): Int? {
        val trimmed = raw.trim()
        if (trimmed.isEmpty() || !trimmed.all { it in '0'..'9' }) return null
        val parsed = trimmed.toLongOrNull() ?: return maxOf(0, maxSeconds)
        val cap = maxOf(0, maxSeconds).toLong()
        return minOf(cap, maxOf(0L, parsed)).toInt()
    }
}
