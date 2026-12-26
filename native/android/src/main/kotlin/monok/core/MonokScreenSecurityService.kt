package monok.core

import android.app.Activity
import android.view.WindowManager

data class ScreenSecuritySnapshot(
    val isProtected: Boolean,
    val activeTags: List<String>,
    val isScreenCaptured: Boolean = false
)

/**
 * Pure JVM-testable ref-counted tag lease manager mirroring iOS `MonokScreenSecurityService`.
 */
class ScreenSecurityLeaseManager(
    private val applyProtection: (Boolean) -> Unit = {}
) {
    private val tags = mutableSetOf<String>()

    companion object {
        fun normalizeTag(raw: String?): String {
            val trimmed = raw?.trim().orEmpty()
            return if (trimmed.isEmpty()) "default" else trimmed
        }
    }

    fun enable(tag: String? = null): ScreenSecuritySnapshot {
        val key = normalizeTag(tag)
        var transitionTo: Boolean? = null
        val snap = synchronized(this) {
            val was = tags.isNotEmpty()
            tags.add(key)
            val now = tags.isNotEmpty()
            if (was != now) transitionTo = now
            ScreenSecuritySnapshot(isProtected = now, activeTags = tags.sorted())
        }
        transitionTo?.let(applyProtection)
        return snap
    }

    fun disable(tag: String? = null): ScreenSecuritySnapshot {
        val key = normalizeTag(tag)
        var transitionTo: Boolean? = null
        val snap = synchronized(this) {
            val was = tags.isNotEmpty()
            tags.remove(key)
            val now = tags.isNotEmpty()
            if (was != now) transitionTo = now
            ScreenSecuritySnapshot(isProtected = now, activeTags = tags.sorted())
        }
        transitionTo?.let(applyProtection)
        return snap
    }

    fun releaseAll(): ScreenSecuritySnapshot {
        var shouldDisable = false
        synchronized(this) {
            if (tags.isNotEmpty()) {
                shouldDisable = true
                tags.clear()
            }
        }
        if (shouldDisable) applyProtection(false)
        return ScreenSecuritySnapshot(isProtected = false, activeTags = emptyList())
    }

    fun snapshot(): ScreenSecuritySnapshot = synchronized(this) {
        ScreenSecuritySnapshot(isProtected = tags.isNotEmpty(), activeTags = tags.sorted())
    }
}

/**
 * Platform-native Android `WindowManager.LayoutParams.FLAG_SECURE` screen-capture shield.
 * Zero AndroidX, React Native, or uni-app UTS imports.
 */
object MonokScreenSecurityService {
    private val manager = ScreenSecurityLeaseManager()

    private fun applyFlag(activity: Activity?, secure: Boolean) {
        val act = activity ?: return
        act.runOnUiThread {
            val window = act.window ?: return@runOnUiThread
            if (secure) {
                window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
            } else {
                window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
            }
        }
    }

    fun enable(activity: Activity?, tag: String? = null): ScreenSecuritySnapshot {
        val snap = manager.enable(tag)
        applyFlag(activity, snap.isProtected)
        return snap
    }

    fun disable(activity: Activity?, tag: String? = null): ScreenSecuritySnapshot {
        val snap = manager.disable(tag)
        applyFlag(activity, snap.isProtected)
        return snap
    }

    fun releaseAll(activity: Activity?): ScreenSecuritySnapshot {
        val snap = manager.releaseAll()
        applyFlag(activity, false)
        return snap
    }

    fun snapshot(): ScreenSecuritySnapshot = manager.snapshot()
}
