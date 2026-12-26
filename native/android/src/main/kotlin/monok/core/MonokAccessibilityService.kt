package monok.core

import android.content.Context
import android.provider.Settings
import android.view.accessibility.AccessibilityManager

data class AccessibilityPreferencesSnapshot(
    val screenReaderEnabled: Boolean,
    val reduceMotionEnabled: Boolean,
    val boldTextEnabled: Boolean,
    val fontScale: Float,
    val prefersLargeText: Boolean
)

/**
 * Pure JVM-testable accessibility-preferences classifier mirroring iOS `MonokAccessibilityService`.
 */
object MonokAccessibilityHelper {
    fun classify(
        screenReader: Boolean,
        animatorDurationScale: Float,
        boldText: Boolean,
        fontScale: Float
    ): AccessibilityPreferencesSnapshot {
        val safeScale = if (fontScale.isFinite() && fontScale > 0f) fontScale else 1f
        val reduceMotion = animatorDurationScale.isFinite() && animatorDurationScale == 0f
        return AccessibilityPreferencesSnapshot(
            screenReaderEnabled = screenReader,
            reduceMotionEnabled = reduceMotion,
            boldTextEnabled = boldText,
            fontScale = safeScale,
            prefersLargeText = safeScale >= 1.3f
        )
    }
}

/**
 * Platform-native Android `AccessibilityManager` + `ANIMATOR_DURATION_SCALE` + `Configuration.fontScale` reader.
 * Zero AndroidX, Play Core, React Native, or uni-app UTS imports.
 */
object MonokAccessibilityService {
    fun currentSnapshot(context: Context?): AccessibilityPreferencesSnapshot {
        val ctx = context ?: return MonokAccessibilityHelper.classify(false, 1f, false, 1f)
        return try {
            val am = ctx.getSystemService(Context.ACCESSIBILITY_SERVICE) as? AccessibilityManager
            val screenReader = am != null && am.isEnabled && am.isTouchExplorationEnabled
            val animScale = try {
                Settings.Global.getFloat(ctx.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
            } catch (_: Throwable) {
                1f
            }
            val config = ctx.resources?.configuration
            val fontScale = config?.fontScale ?: 1f
            val boldText = if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.S) {
                (config?.fontWeightAdjustment ?: 0) >= 300
            } else {
                false
            }
            MonokAccessibilityHelper.classify(screenReader, animScale, boldText, fontScale)
        } catch (_: Throwable) {
            MonokAccessibilityHelper.classify(false, 1f, false, 1f)
        }
    }
}
