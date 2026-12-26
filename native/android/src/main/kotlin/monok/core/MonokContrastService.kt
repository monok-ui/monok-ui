package monok.core

import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt

data class ContrastReport(
    val ratio: Double,
    val meetsAA: Boolean,
    val meetsAALarge: Boolean,
    val meetsAAA: Boolean
)

/**
 * Pure JVM-testable WCAG 2.1 luminance & contrast ratio calculator using the exact `0.04045`
 * sRGB linearization threshold. Zero AndroidX, RN, or UTS imports.
 */
object MonokContrastService {
    fun relativeLuminance(hex: String): Double? {
        val rgb = parseRgb(hex) ?: return null
        fun channel(c: Double): Double = if (c <= 0.04045) c / 12.92 else ((c + 0.055) / 1.055).pow(2.4)
        return 0.2126 * channel(rgb.first) + 0.7152 * channel(rgb.second) + 0.0722 * channel(rgb.third)
    }

    fun contrastRatio(fgHex: String, bgHex: String): ContrastReport? {
        val l1 = relativeLuminance(fgHex) ?: return null
        val l2 = relativeLuminance(bgHex) ?: return null
        val ratio = (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)
        val rounded = (ratio * 100.0).roundToInt() / 100.0
        return ContrastReport(
            ratio = rounded,
            meetsAA = ratio >= 4.5,
            meetsAALarge = ratio >= 3.0,
            meetsAAA = ratio >= 7.0
        )
    }

    fun pickReadableInk(bgHex: String, lightHex: String = "#FFFFFF", darkHex: String = "#10131A"): String {
        val lightRatio = contrastRatio(lightHex, bgHex)?.ratio ?: 0.0
        val darkRatio = contrastRatio(darkHex, bgHex)?.ratio ?: 0.0
        return if (lightRatio >= darkRatio) lightHex else darkHex
    }

    private fun parseRgb(raw: String): Triple<Double, Double, Double>? {
        var s = raw.trim().removePrefix("#")
        if (s.length == 3) {
            s = buildString { for (c in s) { append(c); append(c) } }
        }
        if (s.length != 6 && s.length != 8) return null
        val value = s.toLongOrNull(16) ?: return null
        val rgb = if (s.length == 8) value shr 8 else value
        return Triple(
            ((rgb shr 16) and 0xff) / 255.0,
            ((rgb shr 8) and 0xff) / 255.0,
            (rgb and 0xff) / 255.0
        )
    }
}
