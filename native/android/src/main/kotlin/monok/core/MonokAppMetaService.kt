package monok.core

import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.os.Build

enum class AppInstallChannel(val wireName: String) {
    DEBUG("debug"),
    TESTFLIGHT("testflight"),
    APPSTORE("appstore"),
    PLAY("play"),
    SIDELOAD("sideload"),
    UNKNOWN("unknown")
}

data class AppMetaSnapshot(
    val appVersion: String,
    val buildNumber: String,
    val bundleId: String,
    val installChannel: AppInstallChannel,
    val isDebugBuild: Boolean
)

/**
 * Pure JVM-testable semver parser/comparator and install-channel classifier
 * mirroring iOS `MonokAppMetaService`.
 */
object MonokAppMetaHelper {
    fun parseCoreSemver(raw: String): IntArray {
        var cleaned = raw.trim()
        if (cleaned.startsWith("v") || cleaned.startsWith("V")) {
            cleaned = cleaned.substring(1)
        }
        val core = cleaned.substringBefore('-').substringBefore('+')
        if (core.isEmpty()) return intArrayOf(0, 0, 0)
        val parts = core.split('.').map { it.toIntOrNull()?.coerceAtLeast(0) ?: 0 }
        return intArrayOf(
            parts.getOrElse(0) { 0 },
            parts.getOrElse(1) { 0 },
            parts.getOrElse(2) { 0 }
        )
    }

    fun compareSemver(lhs: String, rhs: String): Int {
        val a = parseCoreSemver(lhs)
        val b = parseCoreSemver(rhs)
        for (i in 0 until 3) {
            if (a[i] < b[i]) return -1
            if (a[i] > b[i]) return 1
        }
        return 0
    }

    fun inferChannel(isDebug: Boolean, installerPackage: String?): AppInstallChannel {
        if (isDebug) return AppInstallChannel.DEBUG
        val pkg = installerPackage?.trim()?.lowercase().orEmpty()
        if (pkg.isEmpty()) return AppInstallChannel.SIDELOAD
        return if (pkg == "com.android.vending") AppInstallChannel.PLAY else AppInstallChannel.UNKNOWN
    }
}

/**
 * Platform-native Android app version, build number, package ID, and install channel reader
 * with API 28 (`longVersionCode`) and API 33 (`PackageInfoFlags`, `getInstallSourceInfo`) guards.
 * Zero Play Core, AndroidX, React Native, or uni-app UTS imports.
 */
object MonokAppMetaService {
    @Suppress("DEPRECATION")
    private fun readPackageInfo(pm: PackageManager, pkg: String): PackageInfo {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.getPackageInfo(pkg, PackageManager.PackageInfoFlags.of(0))
        } else {
            pm.getPackageInfo(pkg, 0)
        }
    }

    @Suppress("DEPRECATION")
    private fun readInstallerPackage(pm: PackageManager, pkg: String): String? {
        return try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                pm.getInstallSourceInfo(pkg).installingPackageName
            } else {
                pm.getInstallerPackageName(pkg)
            }
        } catch (_: Throwable) {
            null
        }
    }

    @Suppress("DEPRECATION")
    fun currentSnapshot(context: Context?): AppMetaSnapshot {
        val ctx = context ?: return AppMetaSnapshot(
            appVersion = "0.0.0",
            buildNumber = "0",
            bundleId = "unknown",
            installChannel = AppInstallChannel.UNKNOWN,
            isDebugBuild = false
        )
        return try {
            val pm = ctx.packageManager
            val pkg = ctx.packageName
            val info = readPackageInfo(pm, pkg)
            val version = info.versionName?.trim().takeUnless { it.isNullOrEmpty() } ?: "0.0.0"
            val build = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                info.longVersionCode.toString()
            } else {
                info.versionCode.toString()
            }
            val flags = ctx.applicationInfo?.flags ?: 0
            val isDebug = (flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0
            val installer = readInstallerPackage(pm, pkg)
            AppMetaSnapshot(
                appVersion = version,
                buildNumber = build,
                bundleId = pkg.ifBlank { "unknown" },
                installChannel = MonokAppMetaHelper.inferChannel(isDebug, installer),
                isDebugBuild = isDebug
            )
        } catch (_: Throwable) {
            AppMetaSnapshot(
                appVersion = "0.0.0",
                buildNumber = "0",
                bundleId = ctx.packageName.ifBlank { "unknown" },
                installChannel = AppInstallChannel.UNKNOWN,
                isDebugBuild = false
            )
        }
    }
}
