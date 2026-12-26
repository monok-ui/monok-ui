package monok.core

import android.content.Context
import android.text.format.DateFormat
import java.util.Currency
import java.util.Locale

data class LocaleSnapshot(
    val languageTag: String,
    val languageCode: String,
    val regionCode: String?,
    val isRTL: Boolean,
    val uses24HourClock: Boolean,
    val currencyCode: String?
)

private val RTL_LANG_CODES = setOf("ar", "he", "iw", "fa", "ur", "ps", "ckb", "dv", "yi")

fun isRtlLanguageCode(code: String?): Boolean {
    val norm = code?.trim()?.lowercase().orEmpty()
    if (norm.isEmpty()) return false
    val primary = norm.substringBefore('-').substringBefore('_')
    return RTL_LANG_CODES.contains(primary)
}

fun normalizeLocaleTag(raw: String?): String {
    val normalized = raw?.trim()?.replace('_', '-').orEmpty()
    return if (normalized.isEmpty()) "en-US" else normalized
}

/**
 * Pure JVM-testable helper converting a Java `Locale` into normalized `LocaleSnapshot`.
 */
fun snapshotFromLocale(locale: Locale, uses24HourClock: Boolean): LocaleSnapshot {
    val tag = normalizeLocaleTag(locale.toLanguageTag())
    val lang = locale.language.lowercase().ifEmpty { "en" }
    val region = locale.country.uppercase().ifEmpty { null }
    val currency = try {
        Currency.getInstance(locale)?.currencyCode
    } catch (_: Throwable) {
        null
    }
    return LocaleSnapshot(
        languageTag = tag,
        languageCode = lang,
        regionCode = region,
        isRTL = isRtlLanguageCode(lang),
        uses24HourClock = uses24HourClock,
        currencyCode = currency
    )
}

/**
 * Platform-native Android locale/RTL/24-hour snapshot service.
 * Zero AndroidX, React Native, or uni-app UTS imports.
 */
object MonokLocaleService {
    fun currentSnapshot(context: Context?): LocaleSnapshot {
        val locale = Locale.getDefault()
        val is24 = try {
            if (context != null) DateFormat.is24HourFormat(context) else false
        } catch (_: Throwable) {
            false
        }
        return snapshotFromLocale(locale, is24)
    }
}
