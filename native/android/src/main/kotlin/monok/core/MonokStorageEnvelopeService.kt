package monok.core

import java.nio.charset.StandardCharsets

data class StorageEnvelopeCheck(
    val isValid: Boolean,
    val key: String,
    val byteLength: Int,
    val isExpired: Boolean,
    val rejectionReason: String?
)

/**
 * Pure JVM-testable storage key, payload-size & TTL envelope validator mirroring iOS
 * `MonokStorageEnvelopeService`. Zero AndroidX, MMKV, React Native, or UTS imports.
 */
object MonokStorageEnvelopeService {
    const val DEFAULT_MAX_UTF8_BYTES: Int = 65_536

    fun isValidKey(key: String): Boolean {
        if (key.isEmpty() || key.length > 64) return false
        return key.all { ch ->
            ch in '0'..'9' || ch in 'A'..'Z' || ch in 'a'..'z' ||
                ch == '.' || ch == '_' || ch == ':' || ch == '-'
        }
    }

    fun validate(
        key: String,
        payload: String,
        expiresAtEpochMs: Double? = null,
        nowEpochMs: Double = System.currentTimeMillis().toDouble(),
        maxUtf8Bytes: Int = DEFAULT_MAX_UTF8_BYTES
    ): StorageEnvelopeCheck {
        val byteLength = payload.toByteArray(StandardCharsets.UTF_8).size
        if (!isValidKey(key)) {
            return StorageEnvelopeCheck(false, key, byteLength, false, "invalid_key")
        }
        val safeMax = maxOf(1, maxUtf8Bytes)
        if (byteLength > safeMax) {
            return StorageEnvelopeCheck(false, key, byteLength, false, "payload_too_large")
        }
        if (expiresAtEpochMs != null) {
            if (!expiresAtEpochMs.isFinite() || !nowEpochMs.isFinite() || expiresAtEpochMs <= 0.0) {
                return StorageEnvelopeCheck(false, key, byteLength, false, "invalid_expiration")
            }
            val expired = nowEpochMs >= expiresAtEpochMs
            return StorageEnvelopeCheck(
                isValid = !expired,
                key = key,
                byteLength = byteLength,
                isExpired = expired,
                rejectionReason = if (expired) "expired" else null
            )
        }
        return StorageEnvelopeCheck(true, key, byteLength, false, null)
    }
}
