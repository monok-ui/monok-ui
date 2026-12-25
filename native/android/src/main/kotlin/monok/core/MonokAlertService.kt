package monok.core

import android.app.Activity
import android.app.AlertDialog
import android.os.Looper

enum class AlertOutcome(val wireName: String) {
    CONFIRMED("confirmed"),
    CANCELLED("cancelled"),
    UNAVAILABLE("unavailable")
}

data class AlertRequest(
    val presentationId: String,
    val title: String,
    val message: String? = null,
    val confirmLabel: String = "OK",
    val cancelLabel: String? = null,
    val destructive: Boolean = false,
    val theme: MonokThemePayload? = null
)

/**
 * Data-driven native confirmation Alert presenter matching iOS `MonokAlertService`.
 * Zero React Native or uni-app UTS imports.
 */
object MonokAlertService {
    fun present(
        activity: Activity?,
        request: AlertRequest,
        completion: (presentationId: String, outcome: AlertOutcome) -> Unit
    ) {
        if (activity == null || activity.isFinishing || activity.isDestroyed) {
            completion(request.presentationId, AlertOutcome.UNAVAILABLE)
            return
        }

        val showBlock = Runnable {
            if (activity.isFinishing || activity.isDestroyed) {
                completion(request.presentationId, AlertOutcome.UNAVAILABLE)
                return@Runnable
            }

            var settled = false
            fun settle(outcome: AlertOutcome) {
                if (settled) return
                settled = true
                completion(request.presentationId, outcome)
            }

            val builder = AlertDialog.Builder(activity)
                .setTitle(request.title)
                .setCancelable(request.cancelLabel != null)

            if (!request.message.isNullOrBlank()) {
                builder.setMessage(request.message)
            }

            builder.setPositiveButton(request.confirmLabel) { _, _ ->
                settle(AlertOutcome.CONFIRMED)
            }

            if (request.cancelLabel != null) {
                builder.setNegativeButton(request.cancelLabel) { _, _ ->
                    settle(AlertOutcome.CANCELLED)
                }
                builder.setOnCancelListener {
                    settle(AlertOutcome.CANCELLED)
                }
            }

            val dialog = builder.create()
            dialog.setOnShowListener {
                val theme = request.theme
                val color = if (request.destructive) {
                    theme?.destructiveColorOrNull() ?: 0xFFDC2626.toInt()
                } else {
                    theme?.actionBackgroundColorOrNull()
                }
                if (color != null) {
                    dialog.getButton(AlertDialog.BUTTON_POSITIVE)?.setTextColor(color)
                }
            }
            dialog.show()
        }

        if (Looper.myLooper() == Looper.getMainLooper()) {
            showBlock.run()
        } else {
            activity.runOnUiThread(showBlock)
        }
    }
}
