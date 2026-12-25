package monok.core

data class WheelPickerOption(
    val value: String,
    val label: String
)

data class WheelPickerRequest(
    val presentationId: String,
    val title: String? = null,
    val columns: List<List<WheelPickerOption>>,
    val selectedIndices: List<Int> = emptyList(),
    val theme: MonokThemePayload? = null
)

/**
 * Pure Kotlin WheelPicker multi-column schema & index normalization matching iOS `MonokWheelPickerService`.
 * Zero React Native or uni-app UTS imports.
 */
object MonokWheelPickerService {
    fun normalizeIndices(indices: List<Int>, columns: List<List<WheelPickerOption>>): List<Int> {
        return columns.mapIndexed { idx, col ->
            if (col.isEmpty()) 0
            else {
                val raw = indices.getOrElse(idx) { 0 }
                raw.coerceIn(0, col.size - 1)
            }
        }
    }
}
