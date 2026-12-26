package monok.core

import kotlin.math.abs
import kotlin.math.floor

/**
 * Pure JVM-testable humanized millisecond duration formatter mirroring iOS
 * `MonokDurationService` and `@monok-ui/core` `formatDurationMs`. Zero AndroidX, RN, or UTS imports.
 */
object MonokDurationService {
    private data class Unit(val ms: Long, val compact: String, val verbose: String)

    private val units = listOf(
        Unit(86_400_000L, "d", "day"),
        Unit(3_600_000L, "h", "hr"),
        Unit(60_000L, "m", "min"),
        Unit(1_000L, "s", "sec"),
        Unit(1L, "ms", "ms")
    )

    fun formatMs(valueMs: Double, maxUnits: Int = 2, compact: Boolean = true): String {
        if (!valueMs.isFinite()) return if (compact) "0ms" else "0 ms"
        val safeMs = maxOf(0L, floor(abs(valueMs)).toLong())
        val cap = maxOf(1, maxUnits)
        if (safeMs == 0L) return if (compact) "0ms" else "0 ms"

        var remaining = safeMs
        val parts = mutableListOf<String>()
        for (unit in units) {
            if (remaining >= unit.ms || (unit.ms == 1L && parts.isEmpty())) {
                val count = remaining / unit.ms
                remaining %= unit.ms
                parts.add(if (compact) "${count}${unit.compact}" else "$count ${unit.verbose}")
                if (parts.size >= cap) break
            }
        }
        return parts.joinToString(" ")
    }
}
