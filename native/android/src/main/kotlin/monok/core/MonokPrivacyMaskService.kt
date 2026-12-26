package monok.core

/**
 * Pure JVM-testable PII & secret masking helpers mirroring iOS `MonokPrivacyMaskService`.
 * Zero AndroidX, RN, or UTS imports.
 */
object MonokPrivacyMaskService {
    fun maskLast4(raw: String, maskChar: String = "•"): String {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) return ""
        if (trimmed.length <= 4) return maskChar.repeat(trimmed.length)
        return "${maskChar.repeat(4)} ${trimmed.takeLast(4)}"
    }

    fun maskEmail(raw: String): String {
        val trimmed = raw.trim()
        val at = trimmed.indexOf('@')
        if (at <= 0 || at >= trimmed.length - 1) {
            return maskSecret(trimmed, visiblePrefix = 0, visibleSuffix = 0)
        }
        val local = trimmed.substring(0, at)
        val domain = trimmed.substring(at + 1)
        val head = if (local.length <= 1) "*" else "${local[0]}***"
        return "$head@$domain"
    }

    fun maskSecret(raw: String, visiblePrefix: Int = 3, visibleSuffix: Int = 4): String {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) return ""
        val pre = maxOf(0, visiblePrefix)
        val suf = maxOf(0, visibleSuffix)
        if (trimmed.length <= pre + suf + 2) {
            return "•".repeat(maxOf(4, trimmed.length))
        }
        val start = if (pre > 0) trimmed.take(pre) else ""
        val end = if (suf > 0) trimmed.takeLast(suf) else ""
        return "$start••••$end"
    }
}
