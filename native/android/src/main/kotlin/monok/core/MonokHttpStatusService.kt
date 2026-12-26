package monok.core

/** Pure RFC 9110 §15 HTTP status code classifier & retryability guard (#50 milestone). */
object MonokHttpStatusService {
    private val RETRYABLE_CODES = setOf(408, 425, 429, 500, 502, 503, 504)

    fun statusClass(code: Int): String? {
        if (code < 100 || code > 599) return null
        return "${code / 100}xx"
    }

    fun isRetryable(code: Int): Boolean {
        if (code < 100 || code > 599) return false
        return code in RETRYABLE_CODES
    }
}
