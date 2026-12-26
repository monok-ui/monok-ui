package monok.core

import android.app.Activity
import android.os.Build
import android.view.WindowInsets

data class KeyboardInsetSnapshot(
    val isVisible: Boolean,
    val heightPx: Double,
    val animationDurationMs: Int
)

/**
 * Pure JVM-testable soft-keyboard inset normalizer mirroring iOS `MonokKeyboardService`.
 */
object MonokKeyboardHelper {
    fun normalize(heightPx: Double, animationDurationMs: Int = 250): KeyboardInsetSnapshot {
        val safeHeight = if (heightPx.isFinite() && heightPx > 0.0) heightPx else 0.0
        val safeDur = animationDurationMs.coerceIn(0, 1000)
        return KeyboardInsetSnapshot(
            isVisible = safeHeight > 0.0,
            heightPx = safeHeight,
            animationDurationMs = safeDur
        )
    }
}

/**
 * Platform-native Android `WindowInsets.Type.ime()` reader (API 30+ guard; zero AndroidX,
 * Play Core, React Native, or uni-app UTS imports).
 */
object MonokKeyboardService {
    @Volatile
    private var lastSnapshot = MonokKeyboardHelper.normalize(0.0, 250)

    fun currentSnapshot(activity: Activity?): KeyboardInsetSnapshot {
        val act = activity ?: return lastSnapshot
        return try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                val insets = act.window?.decorView?.rootWindowInsets
                val imeHeight = insets?.getInsets(WindowInsets.Type.ime())?.bottom ?: 0
                val navHeight = insets?.getInsets(WindowInsets.Type.navigationBars())?.bottom ?: 0
                val effective = (imeHeight - navHeight).coerceAtLeast(0).toDouble()
                val snap = MonokKeyboardHelper.normalize(effective, 250)
                lastSnapshot = snap
                snap
            } else {
                lastSnapshot
            }
        } catch (_: Throwable) {
            lastSnapshot
        }
    }

    fun update(heightPx: Double, animationDurationMs: Int = 250): KeyboardInsetSnapshot {
        val snap = MonokKeyboardHelper.normalize(heightPx, animationDurationMs)
        lastSnapshot = snap
        return snap
    }
}
