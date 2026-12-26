package monok.core

data class MonokByteRange(
    val start: Long,
    val end: Long,
    val length: Long,
    val contentRange: String
)

/**
 * Pure JVM-testable RFC 9110 Section 14.1.2 single byte-range parser (#45 milestone)
 * mirroring iOS `MonokRangeHeaderService`. Zero AndroidX/RN/UTS imports.
 */
object MonokRangeHeaderService {
    private val rangeRegex = Regex("^bytes=(\\d*)-(\\d*)$", RegexOption.IGNORE_CASE)

    fun parse(header: String, totalLength: Long): MonokByteRange? {
        if (totalLength <= 0L) return null
        val match = rangeRegex.matchEntire(header.trim()) ?: return null
        val startRaw = match.groupValues[1]
        val endRaw = match.groupValues[2]
        if (startRaw.isEmpty() && endRaw.isEmpty()) return null

        val start: Long
        val end: Long
        if (startRaw.isEmpty()) {
            val suffix = endRaw.toLongOrNull() ?: return null
            if (suffix <= 0L) return null
            start = maxOf(0L, totalLength - suffix)
            end = totalLength - 1L
        } else {
            start = startRaw.toLongOrNull() ?: return null
            if (start < 0L || start >= totalLength) return null
            if (endRaw.isEmpty()) {
                end = totalLength - 1L
            } else {
                val parsedEnd = endRaw.toLongOrNull() ?: return null
                if (parsedEnd < start) return null
                end = minOf(parsedEnd, totalLength - 1L)
            }
        }
        return MonokByteRange(
            start = start,
            end = end,
            length = end - start + 1L,
            contentRange = "bytes $start-$end/$totalLength"
        )
    }
}
