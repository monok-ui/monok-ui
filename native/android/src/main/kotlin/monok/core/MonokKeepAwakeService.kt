package monok.core

import android.app.Activity
import android.view.WindowManager

data class KeepAwakeSnapshot(
    val isActive: Boolean,
    val activeTags: List<String>
)

/**
 * Pure JVM-testable tag-based ref-counted keep-awake lease manager.
 * Mirrors iOS `MonokKeepAwakeService` so multiple screens can safely request wake locks
 * without prematurely clearing `FLAG_KEEP_SCREEN_ON`.
 */
class KeepAwakeLeaseManager(
    private val applySystemState: (Boolean) -> Unit = {}
) {
    private val tags = mutableSetOf<String>()

    companion object {
        fun normalizeTag(raw: String?): String {
            val trimmed = raw?.trim().orEmpty()
            return if (trimmed.isEmpty()) "default" else trimmed
        }
    }

    fun activate(tag: String? = null): KeepAwakeSnapshot {
        val key = normalizeTag(tag)
        var transitionTo: Boolean? = null
        val snap = synchronized(this) {
            val wasActive = tags.isNotEmpty()
            tags.add(key)
            val nowActive = tags.isNotEmpty()
            if (wasActive != nowActive) transitionTo = nowActive
            KeepAwakeSnapshot(isActive = nowActive, activeTags = tags.sorted())
        }
        transitionTo?.let(applySystemState)
        return snap
    }

    fun deactivate(tag: String? = null): KeepAwakeSnapshot {
        val key = normalizeTag(tag)
        var transitionTo: Boolean? = null
        val snap = synchronized(this) {
            val wasActive = tags.isNotEmpty()
            tags.remove(key)
            val nowActive = tags.isNotEmpty()
            if (wasActive != nowActive) transitionTo = nowActive
            KeepAwakeSnapshot(isActive = nowActive, activeTags = tags.sorted())
        }
        transitionTo?.let(applySystemState)
        return snap
    }

    fun releaseAll(): KeepAwakeSnapshot {
        var shouldDisable = false
        synchronized(this) {
            if (tags.isNotEmpty()) {
                shouldDisable = true
                tags.clear()
            }
        }
        if (shouldDisable) applySystemState(false)
        return KeepAwakeSnapshot(isActive = false, activeTags = emptyList())
    }

    fun isActive(tag: String? = null): Boolean = synchronized(this) {
        if (tag != null) tags.contains(normalizeTag(tag)) else tags.isNotEmpty()
    }

    fun snapshot(): KeepAwakeSnapshot = synchronized(this) {
        KeepAwakeSnapshot(isActive = tags.isNotEmpty(), activeTags = tags.sorted())
    }
}

/**
 * Platform-native Android `WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON` service.
 * Zero AndroidX, React Native, or uni-app UTS imports.
 */
object MonokKeepAwakeService {
    private val manager = KeepAwakeLeaseManager()

    private fun applyToActivity(activity: Activity?, keepAwake: Boolean) {
        val act = activity ?: return
        act.runOnUiThread {
            val window = act.window ?: return@runOnUiThread
            if (keepAwake) {
                window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            } else {
                window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            }
        }
    }

    fun activate(activity: Activity?, tag: String? = null): KeepAwakeSnapshot {
        val snap = manager.activate(tag)
        applyToActivity(activity, snap.isActive)
        return snap
    }

    fun deactivate(activity: Activity?, tag: String? = null): KeepAwakeSnapshot {
        val snap = manager.deactivate(tag)
        applyToActivity(activity, snap.isActive)
        return snap
    }

    fun releaseAll(activity: Activity?): KeepAwakeSnapshot {
        val snap = manager.releaseAll()
        applyToActivity(activity, false)
        return snap
    }

    fun snapshot(): KeepAwakeSnapshot = manager.snapshot()
}
