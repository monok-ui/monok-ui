package monok.core

import android.content.Context
import android.content.res.Configuration
import android.os.Build

enum class DeviceFormFactor(val wireName: String) {
    PHONE("phone"),
    TABLET("tablet"),
    DESKTOP("desktop"),
    TV("tv"),
    UNKNOWN("unknown")
}

data class DeviceInfoSnapshot(
    val brand: String,
    val model: String,
    val osName: String,
    val osVersion: String,
    val isEmulator: Boolean,
    val formFactor: DeviceFormFactor
)

/**
 * Pure JVM-testable emulator heuristic & form-factor classifier mirroring iOS `MonokDeviceInfoService`.
 */
object MonokDeviceInfoHelper {
    fun detectEmulator(
        fingerprint: String?,
        model: String?,
        manufacturer: String?,
        hardware: String?
    ): Boolean {
        val fp = fingerprint?.lowercase().orEmpty()
        val m = model?.lowercase().orEmpty()
        val mf = manufacturer?.lowercase().orEmpty()
        val hw = hardware?.lowercase().orEmpty()
        return fp.startsWith("generic") ||
            fp.startsWith("unknown") ||
            fp.contains("emulator") ||
            m.contains("google_sdk") ||
            m.contains("emulator") ||
            m.contains("android sdk built for") ||
            mf.contains("genymotion") ||
            hw.contains("goldfish") ||
            hw.contains("ranchu")
    }

    fun classifyFormFactor(smallestWidthDp: Int, isTv: Boolean): DeviceFormFactor {
        if (isTv) return DeviceFormFactor.TV
        return when {
            smallestWidthDp >= 600 -> DeviceFormFactor.TABLET
            smallestWidthDp > 0 -> DeviceFormFactor.PHONE
            else -> DeviceFormFactor.UNKNOWN
        }
    }
}

/**
 * Platform-native Android `Build` device metadata reader (zero extra permissions,
 * zero AndroidX / Play Core / React Native / uni-app UTS imports).
 */
object MonokDeviceInfoService {
    fun currentSnapshot(context: Context?): DeviceInfoSnapshot {
        val resConfig = context?.resources?.configuration
        val swDp = resConfig?.smallestScreenWidthDp ?: 0
        val uiModeType = (resConfig?.uiMode ?: 0) and Configuration.UI_MODE_TYPE_MASK
        val isTv = uiModeType == Configuration.UI_MODE_TYPE_TELEVISION
        val isEmu = MonokDeviceInfoHelper.detectEmulator(
            Build.FINGERPRINT,
            Build.MODEL,
            Build.MANUFACTURER,
            Build.HARDWARE
        )
        return DeviceInfoSnapshot(
            brand = Build.BRAND ?: "unknown",
            model = Build.MODEL ?: "unknown",
            osName = "Android",
            osVersion = Build.VERSION.RELEASE ?: "unknown",
            isEmulator = isEmu,
            formFactor = MonokDeviceInfoHelper.classifyFormFactor(swDp, isTv)
        )
    }
}
