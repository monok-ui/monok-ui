package monok.core

import android.app.Activity
import android.app.AlertDialog
import android.content.DialogInterface
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.GradientDrawable
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.KeyEvent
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
    private val mainHandler = Handler(Looper.getMainLooper())
    private var activePresentationId: String? = null
    private var activeDialogRef: WeakReference<AlertDialog>? = null
    private var activeActivityRef: WeakReference<Activity>? = null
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

        // Claim presentationId synchronously so rapid dismiss/replace calls before
        // runOnUiThread executes cannot race and resurrect a stale sheet.
        val displaced: Triple<String, AlertDialog?, ActionSheetCallbacks?>? = synchronized(lock) {
            val prevId = activePresentationId
            val prev = if (prevId != null && prevId != request.presentationId) {
                Triple(prevId, activeDialogRef?.get(), activeCallbacks)
            } else {
                null
            }
            activePresentationId = request.presentationId
            activeCallbacks = callbacks
            activeDialogRef = null
            activeActivityRef = WeakReference(activity)
            prev
        }

        val showBlock = Runnable {
            if (displaced != null) {
                val (prevId, prevDialog, prevCallbacks) = displaced
                prevCallbacks?.onWillDismiss(prevId, ActionSheetDismissReason.PROGRAMMATIC)
                dismissDialogSafely(prevDialog)
                prevCallbacks?.onDidDismiss(prevId, ActionSheetDismissReason.PROGRAMMATIC)
            }

            // Abort if dismissed or superseded before the UI thread block ran.
            val stillCurrent = synchronized(lock) { activePresentationId == request.presentationId }
            if (!stillCurrent) {
                return@Runnable
            }

            if (activity.isFinishing || activity.isDestroyed) {
                finishPresentation(
                    presentationId = request.presentationId,
                    reason = ActionSheetDismissReason.PROGRAMMATIC,
                    selectedItemId = null,
                    dialog = null
                )
                return@Runnable
            }

            val density = activity.resources.displayMetrics.density
            val dp = { value: Int -> (value * density).toInt() }
            val theme = request.theme
            val surfaceColor = theme?.surfaceColorOrNull()
                ?: if (theme?.isDark == true) 0xFF1C1C1E.toInt() else Color.WHITE
            val primaryTextColor = theme?.fgPrimaryColorOrNull()
                ?: if (theme?.isDark == true) 0xFFF5F6FA.toInt() else 0xFF111318.toInt()
            val secondaryTextColor = theme?.fgSecondaryColorOrNull()
                ?: if (theme?.isDark == true) 0xFF9EA5B5.toInt() else 0xFF5D6472.toInt()
            val destructiveColor = theme?.destructiveColorOrNull()
                ?: 0xFFDC2626.toInt()
            val radiusCard = theme?.radiusCard?.takeIf { it.isFinite() && it >= 0.0 } ?: 18.0
            val radiusPx = (radiusCard * density).toFloat()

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

            // Preserve controlled dismissal intent when hardware Back is pressed
            // while allowInteractiveDismiss is false.
            dialog.setOnKeyListener { _: DialogInterface, keyCode: Int, event: KeyEvent ->
                if (!request.allowInteractiveDismiss &&
                    keyCode == KeyEvent.KEYCODE_BACK &&
                    event.action == KeyEvent.ACTION_UP
                ) {
                    val activeCb = synchronized(lock) {
                        if (activePresentationId == request.presentationId) activeCallbacks else null
                    }
                    activeCb?.onRequestClose(request.presentationId, ActionSheetDismissReason.BACKDROP)
                    true
                } else {
                    false
                }
            }

            dialog.setOnCancelListener { _: DialogInterface ->
                if (!request.allowInteractiveDismiss) {
                    val activeCb = synchronized(lock) {
                        if (activePresentationId == request.presentationId) activeCallbacks else null
                    }
                    activeCb?.onRequestClose(request.presentationId, ActionSheetDismissReason.BACKDROP)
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

            val commitRef = synchronized(lock) {
                if (activePresentationId == request.presentationId) {
                    activeDialogRef = WeakReference(dialog)
                    true
                } else {
                    false
                }
            }
            if (!commitRef) return@Runnable
            dialog.show()
        }

        if (Looper.myLooper() == Looper.getMainLooper()) {
            showBlock.run()
        } else {
            activity.runOnUiThread(showBlock)
        }

        return true
    }

    fun dismiss(
        presentationId: String,
        reason: ActionSheetDismissReason = ActionSheetDismissReason.PROGRAMMATIC
    ) {
        val (dialog, activity) = synchronized(lock) {
            if (activePresentationId != presentationId) return
            Pair(activeDialogRef?.get(), activeActivityRef?.get())
        }

        val closeBlock = {
            finishPresentation(
                presentationId = presentationId,
                reason = reason,
                selectedItemId = null,
                dialog = dialog
            )
        }

        if (Looper.myLooper() == Looper.getMainLooper()) {
            closeBlock()
        } else if (activity != null && !activity.isFinishing && !activity.isDestroyed) {
            activity.runOnUiThread(closeBlock)
        } else {
            mainHandler.post(closeBlock)
        }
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
            activeActivityRef = null
            activeCallbacks = null
            cb
        }

        if (selectedItemId != null) {
            callbacks?.onSelect(presentationId, selectedItemId)
        }
        if (reason != ActionSheetDismissReason.PROGRAMMATIC) {
            callbacks?.onRequestClose(presentationId, reason)
        }
        callbacks?.onWillDismiss(presentationId, reason)
        dismissDialogSafely(dialog)
        callbacks?.onDidDismiss(presentationId, reason)
    }

    private fun dismissDialogSafely(dialog: AlertDialog?) {
        if (dialog == null) return
        try {
            if (dialog.isShowing) {
                dialog.dismiss()
            }
        } catch (_: IllegalArgumentException) {
            // Activity window may already be detached during teardown.
        }
    }
}
