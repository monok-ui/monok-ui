package monok.core

import android.graphics.Color

/**
 * Compact theme payload serialized from the active Monok UI Design Pack
 * so native Android presenters match Monok's theme tokens.
 */
data class MonokThemePayload(
    val mode: String,
    val isDark: Boolean,
    val canvas: String,
    val surface: String,
    val fgPrimary: String,
    val fgSecondary: String,
    val actionBackground: String,
    val actionForeground: String,
    val destructive: String,
    val radiusCard: Double
) {
    fun canvasColorOrNull(): Int? = parseColorOrNull(canvas)
    fun surfaceColorOrNull(): Int? = parseColorOrNull(surface)
    fun fgPrimaryColorOrNull(): Int? = parseColorOrNull(fgPrimary)
    fun fgSecondaryColorOrNull(): Int? = parseColorOrNull(fgSecondary)
    fun actionBackgroundColorOrNull(): Int? = parseColorOrNull(actionBackground)
    fun actionForegroundColorOrNull(): Int? = parseColorOrNull(actionForeground)
    fun destructiveColorOrNull(): Int? = parseColorOrNull(destructive)

    companion object {
        /**
         * Normalizes `#RGB`, `#RRGGBB`, or CSS `#RRGGBBAA` into Android `#AARRGGBB`.
         * Pure Kotlin helper (zero `android.graphics.Color` dependency) so JVM tests
         * can verify hex validation and CSS RGBA -> Android ARGB rotation directly.
         */
        fun toAndroidArgbHex(hex: String?): String? {
            if (hex.isNullOrBlank()) return null
            val trimmed = hex.trim()
            val raw = if (trimmed.startsWith("#")) trimmed.substring(1) else trimmed
            if (raw.isEmpty() || !raw.all { it in '0'..'9' || it in 'a'..'f' || it in 'A'..'F' }) {
                return null
            }
            val upper = raw.uppercase()
            return when (upper.length) {
                3 -> {
                    val r = upper[0]
                    val g = upper[1]
                    val b = upper[2]
                    "#FF$r$r$g$g$b$b"
                }
                6 -> "#FF$upper"
                8 -> {
                    val rgb = upper.substring(0, 6)
                    val alpha = upper.substring(6, 8)
                    "#$alpha$rgb"
                }
                else -> null
            }
        }

        /**
         * Parses `#RGB`, `#RRGGBB`, or CSS `#RRGGBBAA` safely without crashing.
         * Converts CSS RGBA ordering (`#RRGGBBAA`) to Android ARGB (`#AARRGGBB`)
         * so alpha tokens match iOS `MonokThemePayload.parseHexRGBA`.
         */
        fun parseColorOrNull(hex: String?): Int? {
            val argbHex = toAndroidArgbHex(hex) ?: return null
            return try {
                Color.parseColor(argbHex)
            } catch (_: IllegalArgumentException) {
                null
            }
        }

        fun fromMap(map: Map<String, Any?>?): MonokThemePayload? {
            if (map == null) return null
            val mode = map["mode"] as? String ?: return null
            val isDark = map["isDark"] as? Boolean ?: (mode == "dark")
            val canvas = map["canvas"] as? String ?: return null
            val surface = map["surface"] as? String ?: return null
            val fgPrimary = map["fgPrimary"] as? String ?: return null
            val fgSecondary = map["fgSecondary"] as? String ?: return null
            val actionBackground = map["actionBackground"] as? String ?: return null
            val actionForeground = map["actionForeground"] as? String ?: return null
            val destructive = map["destructive"] as? String ?: return null
            val rawRadius = (map["radiusCard"] as? Number)?.toDouble()
            val radiusCard = if (rawRadius != null && rawRadius.isFinite() && rawRadius >= 0.0) {
                rawRadius
            } else {
                16.0
            }
            return MonokThemePayload(
                mode = mode,
                isDark = isDark,
                canvas = canvas,
                surface = surface,
                fgPrimary = fgPrimary,
                fgSecondary = fgSecondary,
                actionBackground = actionBackground,
                actionForeground = actionForeground,
                destructive = destructive,
                radiusCard = radiusCard
            )
        }
    }
}
