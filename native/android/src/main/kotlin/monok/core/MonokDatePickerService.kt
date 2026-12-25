package monok.core

import android.app.Activity
import android.app.DatePickerDialog
import android.app.TimePickerDialog
import android.os.Looper
import java.util.Locale

enum class DatePickerMode(val wireName: String) {
    DATE("date"),
    TIME("time"),
    DATETIME("datetime")
}

data class DatePickerRequest(
    val presentationId: String,
    val mode: DatePickerMode = DatePickerMode.DATE,
    val valueIso: String? = null,
    val minIso: String? = null,
    val maxIso: String? = null,
    val title: String? = null,
    val theme: MonokThemePayload? = null
)

sealed class DatePickerResult {
    data class Selected(val presentationId: String, val valueIso: String) : DatePickerResult()
    data class Cancelled(val presentationId: String) : DatePickerResult()
    data class Unavailable(val presentationId: String) : DatePickerResult()
}

/**
 * Pure Kotlin + Android `DatePickerDialog` service matching iOS `MonokDatePickerService`.
 * Zero React Native or uni-app UTS imports.
 */
object MonokDatePickerService {
    private val ISO_DATE_REGEX = Regex("^(\\d{4})-(\\d{2})-(\\d{2})$")
    private val ISO_TIME_REGEX = Regex("^(\\d{2}):(\\d{2})$")

    data class DateParts(val year: Int, val month: Int, val day: Int)
    data class TimeParts(val hour: Int, val minute: Int)

    fun parseIsoTime(time: String?): TimeParts? {
        if (time == null) return null
        val match = ISO_TIME_REGEX.matchEntire(time.trim()) ?: return null
        val h = match.groupValues[1].toIntOrNull() ?: return null
        val m = match.groupValues[2].toIntOrNull() ?: return null
        if (h !in 0..23 || m !in 0..59) return null
        return TimeParts(h, m)
    }

    fun formatIsoTime(hour: Int, minute: Int): String =
        String.format(Locale.US, "%02d:%02d", hour.coerceIn(0, 23), minute.coerceIn(0, 59))

    fun parseIsoDate(iso: String?): DateParts? {
        if (iso == null) return null
        val match = ISO_DATE_REGEX.matchEntire(iso.trim()) ?: return null
        val y = match.groupValues[1].toIntOrNull() ?: return null
        val m = match.groupValues[2].toIntOrNull() ?: return null
        val d = match.groupValues[3].toIntOrNull() ?: return null
        if (m !in 1..12 || d !in 1..31) return null
        val maxDay = daysInMonth(y, m)
        if (d > maxDay) return null
        return DateParts(y, m, d)
    }

    fun formatIsoDate(year: Int, month: Int, day: Int): String {
        val safeMonth = month.coerceIn(1, 12)
        val safeDay = day.coerceIn(1, daysInMonth(year, safeMonth))
        return String.format(Locale.US, "%04d-%02d-%02d", year, safeMonth, safeDay)
    }

    fun clampIsoDate(valueIso: String, minIso: String?, maxIso: String?): String {
        var result = valueIso
        val min = minIso?.let { parseIsoDate(it) }?.let { formatIsoDate(it.year, it.month, it.day) }
        val max = maxIso?.let { parseIsoDate(it) }?.let { formatIsoDate(it.year, it.month, it.day) }
        if (min != null && result < min) result = min
        if (max != null && result > max) result = max
        return result
    }

    private fun daysInMonth(year: Int, month: Int): Int = when (month) {
        2 -> if ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0) 29 else 28
        4, 6, 9, 11 -> 30
        else -> 31
    }

    fun present(
        activity: Activity?,
        request: DatePickerRequest,
        completion: (DatePickerResult) -> Unit
    ) {
        if (activity == null || activity.isFinishing || activity.isDestroyed) {
            completion(DatePickerResult.Unavailable(request.presentationId))
            return
        }

        val initial = parseIsoDate(request.valueIso) ?: DateParts(2026, 12, 26)
        val showBlock = Runnable {
            if (activity.isFinishing || activity.isDestroyed) {
                completion(DatePickerResult.Unavailable(request.presentationId))
                return@Runnable
            }
            if (request.mode == DatePickerMode.TIME) {
                val initialTime = parseIsoTime(request.valueIso) ?: TimeParts(9, 0)
                var settled = false
                val timeDialog = TimePickerDialog(
                    activity,
                    { _, hourOfDay, minute ->
                        if (settled) return@TimePickerDialog
                        settled = true
                        completion(
                            DatePickerResult.Selected(
                                request.presentationId,
                                formatIsoTime(hourOfDay, minute)
                            )
                        )
                    },
                    initialTime.hour,
                    initialTime.minute,
                    true
                )
                if (!request.title.isNullOrBlank()) {
                    timeDialog.setTitle(request.title)
                }
                timeDialog.setOnCancelListener {
                    if (settled) return@setOnCancelListener
                    settled = true
                    completion(DatePickerResult.Cancelled(request.presentationId))
                }
                timeDialog.show()
                return@Runnable
            }
            var settled = false
            val dialog = DatePickerDialog(
                activity,
                { _, year, monthZeroBased, dayOfMonth ->
                    if (settled) return@DatePickerDialog
                    settled = true
                    val picked = clampIsoDate(
                        formatIsoDate(year, monthZeroBased + 1, dayOfMonth),
                        request.minIso,
                        request.maxIso
                    )
                    completion(DatePickerResult.Selected(request.presentationId, picked))
                },
                initial.year,
                initial.month - 1,
                initial.day
            )
            if (!request.title.isNullOrBlank()) {
                dialog.setTitle(request.title)
            }
            dialog.setOnCancelListener {
                if (settled) return@setOnCancelListener
                settled = true
                completion(DatePickerResult.Cancelled(request.presentationId))
            }
            dialog.show()
        }

        if (Looper.myLooper() == Looper.getMainLooper()) {
            showBlock.run()
        } else {
            activity.runOnUiThread(showBlock)
        }
    }
}
