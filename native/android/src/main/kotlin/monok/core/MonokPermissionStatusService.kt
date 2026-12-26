package monok.core

import android.Manifest
import android.app.NotificationManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build

enum class MonokPermissionCapability(val wireName: String) {
    CAMERA("camera"),
    PHOTOS("photos"),
    MICROPHONE("microphone"),
    LOCATION("location"),
    NOTIFICATIONS("notifications"),
    CONTACTS("contacts");

    companion object {
        fun parse(raw: String): MonokPermissionCapability? =
            when (raw.trim().lowercase()) {
                "camera" -> CAMERA
                "photos" -> PHOTOS
                "microphone" -> MICROPHONE
                "location" -> LOCATION
                "notifications" -> NOTIFICATIONS
                "contacts" -> CONTACTS
                else -> null
            }
    }
}

enum class MonokPermissionState(val wireName: String) {
    GRANTED("granted"),
    DENIED("denied"),
    NOT_DETERMINED("not_determined"),
    RESTRICTED("restricted"),
    LIMITED("limited"),
    UNAVAILABLE("unavailable")
}

data class PermissionStatusSnapshot(
    val capability: MonokPermissionCapability,
    val state: MonokPermissionState,
    val canRequestPrompt: Boolean,
    val shouldOpenSettings: Boolean
)

/**
 * Pure JVM-testable permission status normalizer mirroring iOS `MonokPermissionStatusService`.
 * Read-only — never triggers OS permission prompts.
 */
object MonokPermissionStatusHelper {
    fun normalize(
        capability: MonokPermissionCapability,
        state: MonokPermissionState
    ): PermissionStatusSnapshot = PermissionStatusSnapshot(
        capability = capability,
        state = state,
        canRequestPrompt = state == MonokPermissionState.NOT_DETERMINED,
        shouldOpenSettings = state == MonokPermissionState.DENIED || state == MonokPermissionState.RESTRICTED
    )

    fun fromAndroidGrantCode(
        capability: MonokPermissionCapability,
        grantResult: Int,
        hasAskedBefore: Boolean
    ): PermissionStatusSnapshot {
        val state = when {
            grantResult == PackageManager.PERMISSION_GRANTED -> MonokPermissionState.GRANTED
            hasAskedBefore -> MonokPermissionState.DENIED
            else -> MonokPermissionState.NOT_DETERMINED
        }
        return normalize(capability, state)
    }
}

/**
 * Read-only Android permission status reader (zero AndroidX, Play Core, React Native, or UTS imports).
 */
object MonokPermissionStatusService {
    fun status(context: Context?, capability: MonokPermissionCapability): PermissionStatusSnapshot {
        val ctx = context ?: return MonokPermissionStatusHelper.normalize(capability, MonokPermissionState.UNAVAILABLE)
        return try {
            if (capability == MonokPermissionCapability.NOTIFICATIONS) {
                val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                val enabled = nm?.areNotificationsEnabled() ?: false
                return MonokPermissionStatusHelper.normalize(
                    capability,
                    if (enabled) MonokPermissionState.GRANTED else MonokPermissionState.DENIED
                )
            }
            val manifestPermission = when (capability) {
                MonokPermissionCapability.CAMERA -> Manifest.permission.CAMERA
                MonokPermissionCapability.MICROPHONE -> Manifest.permission.RECORD_AUDIO
                MonokPermissionCapability.LOCATION -> Manifest.permission.ACCESS_COARSE_LOCATION
                MonokPermissionCapability.CONTACTS -> Manifest.permission.READ_CONTACTS
                MonokPermissionCapability.PHOTOS ->
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                        Manifest.permission.READ_MEDIA_IMAGES
                    } else {
                        Manifest.permission.READ_EXTERNAL_STORAGE
                    }
                MonokPermissionCapability.NOTIFICATIONS -> return MonokPermissionStatusHelper.normalize(
                    capability,
                    MonokPermissionState.UNAVAILABLE
                )
            }
            val res = ctx.checkSelfPermission(manifestPermission)
            MonokPermissionStatusHelper.fromAndroidGrantCode(
                capability = capability,
                grantResult = res,
                hasAskedBefore = false
            )
        } catch (_: Throwable) {
            MonokPermissionStatusHelper.normalize(capability, MonokPermissionState.UNAVAILABLE)
        }
    }
}
