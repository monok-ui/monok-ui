package monok.core

import android.app.Activity
import android.view.WindowManager

data class BrightnessSnapshot(
    val currentLevel: Float?,
    val savedLevel: Float?,
    val isOverridden: Boolean
)

/**
 * Pure JVM-testable window brightness override controller mirroring iOS `MonokBrightnessService`.
 * Preserves the original baseline across repeated `saveAndSet()` calls.
 */
class BrightnessOverrideManager(
    private val readCurrent: () -> Float? = { null },
    private val applyLevel: (Float) -> Unit = {},
    private val clearOverride: () -> Unit = {}
) {
    private var savedLevel: Float? = null
    private var overriddenLevel: Float? = null

    companion object {
        fun clampLevel(raw: Float): Float? {
            if (!raw.isFinite()) return null
            return raw.coerceIn(0f, 1f)
        }
    }

    fun saveAndSet(raw: Float): BrightnessSnapshot {
        val clamped = clampLevel(raw) ?: return snapshot()
        synchronized(this) {
            if (savedLevel == null) {
                savedLevel = readCurrent()
            }
            overriddenLevel = clamped
        }
        applyLevel(clamped)
        return snapshot()
    }

    fun restore(): BrightnessSnapshot {
        val hadSaved: Float?
        synchronized(this) {
            hadSaved = savedLevel
            savedLevel = null
            overriddenLevel = null
        }
        clearOverride()
        return BrightnessSnapshot(
            currentLevel = hadSaved ?: readCurrent(),
            savedLevel = null,
            isOverridden = false
        )
    }

    fun snapshot(): BrightnessSnapshot = synchronized(this) {
        BrightnessSnapshot(
            currentLevel = overriddenLevel ?: readCurrent(),
            savedLevel = savedLevel,
            isOverridden = overriddenLevel != null
        )
    }
}

/**
 * Platform-native Android `WindowManager.LayoutParams.screenBrightness` override.
 * Uses `BRIGHTNESS_OVERRIDE_NONE` (`-1.0f`) on restore so system brightness resumes cleanly.
 * Zero AndroidX, React Native, or uni-app UTS imports.
 */
object MonokBrightnessService {
    private val manager = BrightnessOverrideManager()

    fun saveAndSet(activity: Activity?, level: Float): BrightnessSnapshot {
        val clamped = BrightnessOverrideManager.clampLevel(level) ?: return manager.snapshot()
        activity?.runOnUiThread {
            val window = activity.window ?: return@runOnUiThread
            val params = window.attributes
            params.screenBrightness = clamped
            window.attributes = params
        }
        return manager.saveAndSet(clamped)
    }

    fun restore(activity: Activity?): BrightnessSnapshot {
        activity?.runOnUiThread {
            val window = activity.window ?: return@runOnUiThread
            val params = window.attributes
            params.screenBrightness = WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE
            window.attributes = params
        }
        return manager.restore()
    }

    fun snapshot(): BrightnessSnapshot = manager.snapshot()
}
