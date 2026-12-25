package monok.core

import android.os.Build
import android.view.HapticFeedbackConstants
import android.view.View

enum class MonokHapticStyle(val wireName: String) {
    IMPACT_LIGHT("impactLight"),
    IMPACT_MEDIUM("impactMedium"),
    SELECTION("selection"),
    NOTIFICATION_SUCCESS("notificationSuccess"),
    NOTIFICATION_WARNING("notificationWarning"),
    NOTIFICATION_ERROR("notificationError");

    companion object {
        fun fromWireName(name: String): MonokHapticStyle? =
            entries.firstOrNull { it.wireName == name }
    }
}

/**
 * Pure Kotlin haptic feedback service using View.performHapticFeedback and
 * HapticFeedbackConstants with safe API-level fallbacks.
 * Zero React Native or uni-app UTS imports.
 */
object MonokHapticsService {
    fun trigger(view: View?, style: MonokHapticStyle): Boolean {
        if (view == null) return false
        val constant = resolveConstant(style)
        return view.performHapticFeedback(
            constant,
            HapticFeedbackConstants.FLAG_IGNORE_GLOBAL_SETTING
        )
    }

    fun impactLight(view: View?): Boolean = trigger(view, MonokHapticStyle.IMPACT_LIGHT)
    fun impactMedium(view: View?): Boolean = trigger(view, MonokHapticStyle.IMPACT_MEDIUM)
    fun selection(view: View?): Boolean = trigger(view, MonokHapticStyle.SELECTION)
    fun notificationSuccess(view: View?): Boolean =
        trigger(view, MonokHapticStyle.NOTIFICATION_SUCCESS)
    fun notificationWarning(view: View?): Boolean =
        trigger(view, MonokHapticStyle.NOTIFICATION_WARNING)
    fun notificationError(view: View?): Boolean =
        trigger(view, MonokHapticStyle.NOTIFICATION_ERROR)

    private fun resolveConstant(style: MonokHapticStyle): Int = when (style) {
        MonokHapticStyle.IMPACT_LIGHT ->
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                HapticFeedbackConstants.TEXT_HANDLE_MOVE
            } else {
                HapticFeedbackConstants.KEYBOARD_TAP
            }

        MonokHapticStyle.IMPACT_MEDIUM ->
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                HapticFeedbackConstants.VIRTUAL_KEY_RELEASE
            } else {
                HapticFeedbackConstants.VIRTUAL_KEY
            }

        MonokHapticStyle.SELECTION ->
            HapticFeedbackConstants.CLOCK_TICK

        MonokHapticStyle.NOTIFICATION_SUCCESS ->
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                HapticFeedbackConstants.CONFIRM
            } else {
                HapticFeedbackConstants.VIRTUAL_KEY
            }

        MonokHapticStyle.NOTIFICATION_WARNING ->
            HapticFeedbackConstants.LONG_PRESS

        MonokHapticStyle.NOTIFICATION_ERROR ->
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                HapticFeedbackConstants.REJECT
            } else {
                HapticFeedbackConstants.LONG_PRESS
            }
    }
}
