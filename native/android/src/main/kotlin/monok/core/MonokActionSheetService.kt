package monok.core

import android.app.Activity
import android.app.AlertDialog
import android.content.DialogInterface
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.ViewGroup
import android.widget.LinearLayout
import android.widget.TextView
import java.lang.ref.WeakReference

enum class ActionSheetItemStyle(val wireName: String) {
    DEFAULT("default"),
    CANCEL("cancel"),
    DESTRUCTIVE("destructive");

    companion object {
        fun fromWireName(name: String?): ActionSheetItemStyle = when (name) {
            "cancel" -> CANCEL
            "destructive" -> DESTRUCTIVE
            else -> DEFAULT
        }
    }
}

data class ActionSheetItem(
    val id: String,
    val label: String,
    val style: ActionSheetItemStyle = ActionSheetItemStyle.DEFAULT,
    val disabled: Boolean = false
)

data class ActionSheetRequest(
    val presentationId: String,
    val title: String? = null,
    val message: String? = null,
    val items: List<ActionSheetItem>,
    val allowInteractiveDismiss: Boolean = true,
    val theme: MonokThemePayload? = null
)

enum class ActionSheetDismissReason(val wireName: String) {
    ITEM_SELECT("item_select"),
    CANCEL("cancel"),
    BACKDROP("backdrop"),
    PROGRAMMATIC("programmatic")
}

interface ActionSheetCallbacks {
    fun onRequestClose(presentationId: String, reason: ActionSheetDismissReason)
    fun onWillDismiss(presentationId: String, reason: ActionSheetDismissReason)
    fun onDidDismiss(presentationId: String, reason: ActionSheetDismissReason)
    fun onSelect(presentationId: String, itemId: String)
}

/**
 * Data-driven native ActionSheet presenter with three-phase controlled dismissal
 * (`onRequestClose` -> `onWillDismiss` -> `onDidDismiss`) tagged with `presentationId`.
 * Zero React Native or uni-app UTS imports.
 */
object MonokActionSheetService {
    private val lock = Any()
    private var activePresentationId: String? = null
    private var activeDialogRef: WeakReference<AlertDialog>? = null
    private var activeCallbacks: ActionSheetCallbacks? = null

    fun currentPresentationId(): String? = synchronized(lock) { activePresentationId }

    fun present(
        activity: Activity?,
        request: ActionSheetRequest,
        callbacks: ActionSheetCallbacks
    ): Boolean {
        if (activity == null || activity.isFinishing || activity.isDestroyed) {
            return false
        }

        activity.runOnUiThread {
            val previousId = currentPresentationId()
            if (previousId != null && previousId != request.presentationId) {
                dismiss(previousId, ActionSheetDismissReason.PROGRAMMATIC)
            }

            synchronized(lock) {
                activePresentationId = request.presentationId
                activeCallbacks = callbacks
            }

            val density = activity.resources.displayMetrics.density
            val dp = { value: Int -> (value * density).toInt() }
            val theme = request.theme
            val surfaceColor = theme?.surfaceColorOrNull()
                ?: if (theme?.isDark == true) Color.parseColor("#1C1C1E") else Color.WHITE
            val primaryTextColor = theme?.fgPrimaryColorOrNull()
                ?: if (theme?.isDark == true) Color.parseColor("#F5F6FA") else Color.parseColor("#111318")
            val secondaryTextColor = theme?.fgSecondaryColorOrNull()
                ?: if (theme?.isDark == true) Color.parseColor("#9EA5B5") else Color.parseColor("#5D6472")
            val destructiveColor = theme?.destructiveColorOrNull()
                ?: Color.parseColor("#DC2626")
            val radiusPx = ((theme?.radiusCard ?: 18.0) * density).toFloat()

            val container = LinearLayout(activity).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dp(16), dp(16), dp(16), dp(12))
                background = GradientDrawable().apply {
                    shape = GradientDrawable.RECTANGLE
                    setColor(surfaceColor)
                    cornerRadii = floatArrayOf(radiusPx, radiusPx, radiusPx, radiusPx, 0f, 0f, 0f, 0f)
                }
            }

            if (!request.title.isNullOrBlank()) {
                container.addView(TextView(activity).apply {
                    text = request.title
                    textSize = 16f
                    setTextColor(primaryTextColor)
                    setPadding(dp(8), dp(4), dp(8), dp(4))
                })
            }

            if (!request.message.isNullOrBlank()) {
                container.addView(TextView(activity).apply {
                    text = request.message
                    textSize = 13f
                    setTextColor(secondaryTextColor)
                    setPadding(dp(8), dp(0), dp(8), dp(12))
                })
            }

            val dialog = AlertDialog.Builder(activity)
                .setView(container)
                .create()

            dialog.setCancelable(request.allowInteractiveDismiss)
            dialog.setCanceledOnTouchOutside(request.allowInteractiveDismiss)

            for (item in request.items) {
                val itemView = TextView(activity).apply {
                    text = item.label
                    textSize = 15f
                    isEnabled = !item.disabled
                    alpha = if (item.disabled) 0.45f else 1f
                    setPadding(dp(12), dp(14), dp(12), dp(14))
                    layoutParams = LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.WRAP_CONTENT
                    )
                    setTextColor(
                        when (item.style) {
                            ActionSheetItemStyle.DESTRUCTIVE -> destructiveColor
                            ActionSheetItemStyle.CANCEL -> secondaryTextColor
                            ActionSheetItemStyle.DEFAULT -> primaryTextColor
                        }
                    )
                    setOnClickListener {
                        if (item.disabled) return@setOnClickListener
                        val reason = if (item.style == ActionSheetItemStyle.CANCEL) {
                            ActionSheetDismissReason.CANCEL
                        } else {
                            ActionSheetDismissReason.ITEM_SELECT
                        }
                        finishPresentation(
                            presentationId = request.presentationId,
                            reason = reason,
                            selectedItemId = if (item.style == ActionSheetItemStyle.CANCEL) null else item.id,
                            dialog = dialog
                        )
                    }
                }
                container.addView(itemView)
            }

            dialog.setOnCancelListener { _: DialogInterface ->
                if (!request.allowInteractiveDismiss) {
                    callbacks.onRequestClose(request.presentationId, ActionSheetDismissReason.BACKDROP)
                    return@setOnCancelListener
                }
                finishPresentation(
                    presentationId = request.presentationId,
                    reason = ActionSheetDismissReason.BACKDROP,
                    selectedItemId = null,
                    dialog = null
                )
            }

            dialog.window?.apply {
                setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
                setGravity(Gravity.BOTTOM)
                setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT)
            }

            synchronized(lock) {
                activeDialogRef = WeakReference(dialog)
            }
            dialog.show()
        }

        return true
    }

    fun dismiss(
        presentationId: String,
        reason: ActionSheetDismissReason = ActionSheetDismissReason.PROGRAMMATIC
    ) {
        val dialog = synchronized(lock) {
            if (activePresentationId != presentationId) return
            activeDialogRef?.get()
        }
        finishPresentation(
            presentationId = presentationId,
            reason = reason,
            selectedItemId = null,
            dialog = dialog
        )
    }

    private fun finishPresentation(
        presentationId: String,
        reason: ActionSheetDismissReason,
        selectedItemId: String?,
        dialog: AlertDialog?
    ) {
        val callbacks = synchronized(lock) {
            if (activePresentationId != presentationId) return
            val cb = activeCallbacks
            activePresentationId = null
            activeDialogRef = null
            activeCallbacks = null
            cb
        }

        if (selectedItemId != null) {
            callbacks?.onSelect(presentationId, selectedItemId)
        }
        callbacks?.onRequestClose(presentationId, reason)
        callbacks?.onWillDismiss(presentationId, reason)
        if (dialog != null && dialog.isShowing) {
            dialog.dismiss()
        }
        callbacks?.onDidDismiss(presentationId, reason)
    }
}
