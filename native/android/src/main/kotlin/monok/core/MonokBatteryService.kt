package monok.core

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import kotlin.math.roundToInt

enum class BatteryChargeState(val wireName: String) {
    UNKNOWN("unknown"),
    UNPLUGGED("unplugged"),
    CHARGING("charging"),
    FULL("full")
}

data class BatterySnapshot(
    val levelPercent: Int?,
    val state: BatteryChargeState,
    val isCharging: Boolean = state == BatteryChargeState.CHARGING || state == BatteryChargeState.FULL,
    val isLowBattery: Boolean = !isCharging && levelPercent != null && levelPercent <= 20
)

/**
 * Pure JVM-testable battery level/status classifier mirroring iOS `MonokBatteryService`.
 */
object MonokBatteryHelper {
    fun normalizeLevelScale(level: Int, scale: Int): Int? {
        if (level < 0 || scale <= 0) return null
        val pct = (level.toDouble() / scale.toDouble() * 100.0).roundToInt()
        return pct.coerceIn(0, 100)
    }

    fun classify(level: Int, scale: Int, state: BatteryChargeState): BatterySnapshot {
        return BatterySnapshot(levelPercent = normalizeLevelScale(level, scale), state = state)
    }
}

/**
 * Platform-native Android sticky `ACTION_BATTERY_CHANGED` reader (zero extra permissions,
 * zero AndroidX / Play Core / React Native / uni-app UTS imports).
 */
object MonokBatteryService {
    fun currentSnapshot(context: Context?): BatterySnapshot {
        val ctx = context ?: return BatterySnapshot(null, BatteryChargeState.UNKNOWN)
        return try {
            val intent: Intent? = ctx.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
            if (intent == null) return BatterySnapshot(null, BatteryChargeState.UNKNOWN)
            val level = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
            val scale = intent.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
            val rawStatus = intent.getIntExtra(BatteryManager.EXTRA_STATUS, -1)
            val state = when (rawStatus) {
                BatteryManager.BATTERY_STATUS_CHARGING -> BatteryChargeState.CHARGING
                BatteryManager.BATTERY_STATUS_FULL -> BatteryChargeState.FULL
                BatteryManager.BATTERY_STATUS_DISCHARGING,
                BatteryManager.BATTERY_STATUS_NOT_CHARGING -> BatteryChargeState.UNPLUGGED
                else -> BatteryChargeState.UNKNOWN
            }
            MonokBatteryHelper.classify(level, scale, state)
        } catch (_: Throwable) {
            BatterySnapshot(null, BatteryChargeState.UNKNOWN)
        }
    }
}
