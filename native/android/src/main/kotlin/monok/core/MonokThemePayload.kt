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
        fun parseColorOrNull(hex: String?): Int? {
            if (hex.isNullOrBlank()) return null
            val trimmed = hex.trim()
            val normalized = if (trimmed.startsWith("#") && trimmed.length == 4) {
                val r = trimmed[1]
                val g = trimmed[2]
                val b = trimmed[3]
                "#$r$r$g$g$b$b"
            } else {
                trimmed
            }
            return try {
                Color.parseColor(normalized)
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
            val radiusCard = (map["radiusCard"] as? Number)?.toDouble() ?: 16.0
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
