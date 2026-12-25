package monok.core

data class MediaPreviewItem(
    val url: String,
    val kind: String = "image",
    val caption: String? = null
)

data class MediaPreviewRequest(
    val presentationId: String,
    val items: List<MediaPreviewItem>,
    val initialIndex: Int = 0,
    val theme: MonokThemePayload? = null
)

/**
 * Pure Kotlin MediaPreview contract & URL/index guard matching iOS `MonokMediaPreviewService`.
 * Zero React Native or uni-app UTS imports.
 */
object MonokMediaPreviewService {
    fun isAllowedMediaUrl(raw: String?): Boolean {
        if (raw.isNullOrBlank()) return false
        val lower = raw.trim().lowercase()
        return lower.startsWith("https://") || lower.startsWith("http://") || lower.startsWith("file://")
    }

    fun clampIndex(index: Int, count: Int): Int {
        if (count <= 0) return 0
        return index.coerceIn(0, count - 1)
    }
}
