package monok.core

import android.app.Activity
import android.os.Looper
import android.widget.Toast

enum class NativeToastTone(val wireName: String) {
    NEUTRAL("neutral"),
    INFO("info"),
    SUCCESS("success"),
    WARNING("warning"),
    ERROR("error")
}

data class NativeToastMessage(
    val id: String,
    val text: String,
    val tone: NativeToastTone = NativeToastTone.NEUTRAL,
    val rawDurationMs: Int = 2600
) {
    val durationMs: Int = rawDurationMs.coerceAtLeast(500)
}

/**
 * Bounded thread-safe queue for simple text native toasts, matching iOS `MonokToastQueue`.
 * Zero React Native or uni-app UTS imports.
 */
class MonokToastQueue(maxVisible: Int = 3) {
    private val lock = Any()
    private val limit = maxVisible.coerceAtLeast(1)
    private val items = ArrayList<NativeToastMessage>()

    fun enqueue(message: NativeToastMessage): List<NativeToastMessage> = synchronized(lock) {
        items.removeAll { it.id == message.id }
        items.add(0, message)
        while (items.size > limit) {
            items.removeAt(items.lastIndex)
        }
        ArrayList(items)
    }

    fun dismiss(id: String): List<NativeToastMessage> = synchronized(lock) {
        items.removeAll { it.id == id }
        ArrayList(items)
    }

    fun snapshot(): List<NativeToastMessage> = synchronized(lock) {
        ArrayList(items)
    }
}

object MonokToastService {
    fun showSystemToast(activity: Activity?, message: NativeToastMessage): Boolean {
        if (activity == null || activity.isFinishing || activity.isDestroyed) {
            return false
        }
        val length = if (message.durationMs >= 3000) Toast.LENGTH_LONG else Toast.LENGTH_SHORT
        val showBlock = Runnable {
            if (!activity.isFinishing && !activity.isDestroyed) {
                Toast.makeText(activity, message.text, length).show()
            }
        }
        if (Looper.myLooper() == Looper.getMainLooper()) {
            showBlock.run()
        } else {
            activity.runOnUiThread(showBlock)
        }
        return true
    }
}
