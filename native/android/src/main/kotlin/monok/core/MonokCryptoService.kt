package monok.core

import java.security.MessageDigest
import java.security.SecureRandom
import java.util.UUID

/**
 * Pure JVM/Android stdlib cryptographic digest & CSPRNG helper inspired by `expo-crypto`.
 * Zero third-party SDK, AndroidX, React Native, or uni-app UTS imports.
 */
object MonokCryptoService {
    private val secureRandom = SecureRandom()

    fun sha256Hex(input: String): String {
        val digest = MessageDigest.getInstance("SHA-256").digest(input.toByteArray(Charsets.UTF_8))
        val sb = StringBuilder(digest.size * 2)
        for (b in digest) {
            val v = b.toInt() and 0xff
            if (v < 16) sb.append('0')
            sb.append(v.toString(16))
        }
        return sb.toString()
    }

    fun randomUuid(): String = UUID.randomUUID().toString().lowercase()

    fun randomHexBytes(count: Int): String {
        val safeCount = count.coerceIn(1, 256)
        val bytes = ByteArray(safeCount)
        secureRandom.nextBytes(bytes)
        val sb = StringBuilder(safeCount * 2)
        for (b in bytes) {
            val v = b.toInt() and 0xff
            if (v < 16) sb.append('0')
            sb.append(v.toString(16))
        }
        return sb.toString()
    }
}
