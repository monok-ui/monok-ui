package monok.core

import android.app.Activity
import android.content.pm.ActivityInfo

enum class OrientationLock(val wireName: String) {
    UNLOCKED("unlocked"),
    PORTRAIT("portrait"),
    PORTRAIT_UPSIDE_DOWN("portrait_upside_down"),
    LANDSCAPE("landscape"),
    LANDSCAPE_LEFT("landscape_left"),
    LANDSCAPE_RIGHT("landscape_right"),
    ALL("all");

    val isPortraitLocked: Boolean
        get() = this == PORTRAIT || this == PORTRAIT_UPSIDE_DOWN

    val isLandscapeLocked: Boolean
        get() = this == LANDSCAPE || this == LANDSCAPE_LEFT || this == LANDSCAPE_RIGHT

    companion object {
        fun parse(raw: String?): OrientationLock {
            val normalized = raw?.trim()?.lowercase().orEmpty()
            return values().firstOrNull { it.wireName == normalized } ?: UNLOCKED
        }
    }
}

data class OrientationSnapshot(
    val lock: OrientationLock,
    val preferenceOnly: Boolean = false
)

/**
 * Pure JVM-testable orientation lock policy mirroring iOS `MonokOrientationService`.
 */
class OrientationLockManager(
    private val applyLock: (OrientationLock) -> Boolean = { false }
) {
    private var currentLock: OrientationLock = OrientationLock.UNLOCKED

    fun setLock(next: OrientationLock): OrientationSnapshot {
        val preferenceOnly = applyLock(next)
        synchronized(this) {
            currentLock = next
        }
        return OrientationSnapshot(lock = next, preferenceOnly = preferenceOnly)
    }

    fun unlock(): OrientationSnapshot = setLock(OrientationLock.UNLOCKED)

    fun snapshot(): OrientationSnapshot = synchronized(this) {
        OrientationSnapshot(lock = currentLock, preferenceOnly = false)
    }
}

/**
 * Platform-native Android `Activity.requestedOrientation` service.
 * Zero AndroidX, React Native, or uni-app UTS imports.
 */
object MonokOrientationService {
    private val manager = OrientationLockManager()

    fun activityInfoConstant(lock: OrientationLock): Int = when (lock) {
        OrientationLock.UNLOCKED -> ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
        OrientationLock.PORTRAIT -> ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
        OrientationLock.PORTRAIT_UPSIDE_DOWN -> ActivityInfo.SCREEN_ORIENTATION_REVERSE_PORTRAIT
        OrientationLock.LANDSCAPE -> ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
        OrientationLock.LANDSCAPE_LEFT -> ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE
        OrientationLock.LANDSCAPE_RIGHT -> ActivityInfo.SCREEN_ORIENTATION_REVERSE_LANDSCAPE
        OrientationLock.ALL -> ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR
    }

    fun setLock(activity: Activity?, lock: OrientationLock): OrientationSnapshot {
        val act = activity
        val preferenceOnly = act == null
        if (act != null) {
            val constant = activityInfoConstant(lock)
            act.runOnUiThread {
                act.requestedOrientation = constant
            }
        }
        return manager.setLock(lock).copy(preferenceOnly = preferenceOnly)
    }

    fun unlock(activity: Activity?): OrientationSnapshot = setLock(activity, OrientationLock.UNLOCKED)

    fun snapshot(): OrientationSnapshot = manager.snapshot()
}
