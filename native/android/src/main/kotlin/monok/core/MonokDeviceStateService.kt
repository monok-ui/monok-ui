package monok.core

import android.content.Context
import android.os.Build
import android.os.PowerManager

enum class DeviceThermalLevel(val wireName: String) {
    NOMINAL("nominal"),
    FAIR("fair"),
    SERIOUS("serious"),
    CRITICAL("critical")
}

data class DevicePowerThermalSnapshot(
    val isLowPowerMode: Boolean,
    val thermalLevel: DeviceThermalLevel
) {
    val shouldThrottleMotion: Boolean
        get() = isLowPowerMode || thermalLevel == DeviceThermalLevel.SERIOUS || thermalLevel == DeviceThermalLevel.CRITICAL

    val shouldDisableOpticalBlur: Boolean
        get() = isLowPowerMode || thermalLevel == DeviceThermalLevel.SERIOUS || thermalLevel == DeviceThermalLevel.CRITICAL
}

/**
 * Pure JVM-testable mapper from Android API 29+ `PowerManager.THERMAL_STATUS_*` codes
 * into normalized cross-platform `DeviceThermalLevel`.
 */
fun mapAndroidThermalStatus(status: Int): DeviceThermalLevel = when {
    status <= 0 -> DeviceThermalLevel.NOMINAL
    status <= 2 -> DeviceThermalLevel.FAIR
    status == 3 -> DeviceThermalLevel.SERIOUS
    else -> DeviceThermalLevel.CRITICAL
}

fun classifyDevicePowerThermal(
    isLowPowerMode: Boolean,
    thermalLevel: DeviceThermalLevel
): DevicePowerThermalSnapshot = DevicePowerThermalSnapshot(
    isLowPowerMode = isLowPowerMode,
    thermalLevel = thermalLevel
)

/**
 * Platform-native Android `PowerManager` power-save & thermal telemetry.
 * Zero AndroidX, React Native, or uni-app UTS imports.
 */
object MonokDeviceStateService {
    fun currentSnapshot(context: Context?): DevicePowerThermalSnapshot {
        val pm = context?.getSystemService(PowerManager::class.java)
            ?: return DevicePowerThermalSnapshot(false, DeviceThermalLevel.NOMINAL)
        val lowPower = pm.isPowerSaveMode
        val thermal = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            mapAndroidThermalStatus(pm.currentThermalStatus)
        } else {
            DeviceThermalLevel.NOMINAL
        }
        return classifyDevicePowerThermal(isLowPowerMode = lowPower, thermalLevel = thermal)
    }
}
