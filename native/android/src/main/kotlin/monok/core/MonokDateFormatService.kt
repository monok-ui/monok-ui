package monok.core

enum class MonokDayBucket(val wireName: String) {
    TODAY("today"),
    TOMORROW("tomorrow"),
    YESTERDAY("yesterday"),
    PAST("past"),
    FUTURE("future"),
    INVALID("invalid")
}

data class ParsedIsoDate(
    val isValid: Boolean,
    val year: Int,
    val month: Int,
    val day: Int,
    val canonical: String?
)

/**
 * Pure JVM-testable strict Gregorian ISO-8601 `YYYY-MM-DD` validator & day-bucket classifier
 * mirroring iOS `MonokDateFormatService`. Zero AndroidX, RN, or UTS imports.
 */
object MonokDateFormatService {
    fun isLeapYear(year: Int): Boolean =
        (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)

    fun daysInMonth(year: Int, month: Int): Int = when (month) {
        1, 3, 5, 7, 8, 10, 12 -> 31
        4, 6, 9, 11 -> 30
        2 -> if (isLeapYear(year)) 29 else 28
        else -> 0
    }

    fun parseIsoDate(raw: String): ParsedIsoDate {
        val trimmed = raw.trim()
        val parts = trimmed.split('-')
        if (parts.size != 3 || parts[0].length != 4 || parts[1].length != 2 || parts[2].length != 2) {
            return ParsedIsoDate(false, 0, 0, 0, null)
        }
        if (parts.any { p -> !p.all { it in '0'..'9' } }) {
            return ParsedIsoDate(false, 0, 0, 0, null)
        }
        val y = parts[0].toIntOrNull() ?: return ParsedIsoDate(false, 0, 0, 0, null)
        val m = parts[1].toIntOrNull() ?: return ParsedIsoDate(false, 0, 0, 0, null)
        val d = parts[2].toIntOrNull() ?: return ParsedIsoDate(false, 0, 0, 0, null)
        if (y !in 1..9999 || m !in 1..12 || d !in 1..daysInMonth(y, m)) {
            return ParsedIsoDate(false, 0, 0, 0, null)
        }
        return ParsedIsoDate(true, y, m, d, trimmed)
    }

    fun classifyDayOffset(deltaDays: Int): MonokDayBucket = when {
        deltaDays == 0 -> MonokDayBucket.TODAY
        deltaDays == 1 -> MonokDayBucket.TOMORROW
        deltaDays == -1 -> MonokDayBucket.YESTERDAY
        deltaDays < -1 -> MonokDayBucket.PAST
        else -> MonokDayBucket.FUTURE
    }
}
