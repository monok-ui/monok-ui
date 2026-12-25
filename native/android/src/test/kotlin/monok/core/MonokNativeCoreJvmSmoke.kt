package monok.core

/**
 * Pure JVM runtime test suite for `monok.core` non-UI contracts.
 * Executes directly on JDK 17 + android-36/android.jar via `kotlinc` + `java` (no emulator needed).
 */
fun assertEq(name: String, expected: Any?, actual: Any?) {
    if (expected != actual) {
        throw AssertionError("[$name] expected=<$expected> actual=<$actual>")
    }
}

fun main() {
    // 1. DatePicker ISO leap-year validation & clamping
    assertEq("leap-2024", MonokDatePickerService.DateParts(2024, 2, 29), MonokDatePickerService.parseIsoDate("2024-02-29"))
    assertEq("nonleap-2026", null, MonokDatePickerService.parseIsoDate("2026-02-29"))
    assertEq("bad-month", null, MonokDatePickerService.parseIsoDate("2026-13-01"))
    assertEq("clamp-min", "2026-12-01", MonokDatePickerService.clampIsoDate("2026-11-10", "2026-12-01", "2026-12-31"))
    assertEq("clamp-max", "2026-12-31", MonokDatePickerService.clampIsoDate("2027-01-10", "2026-12-01", "2026-12-31"))

    // 2. MediaPreview URL guard & index clamp
    assertEq("url-https", true, MonokMediaPreviewService.isAllowedMediaUrl("https://monok.ui/img.png"))
    assertEq("url-block-js", false, MonokMediaPreviewService.isAllowedMediaUrl("javascript:alert(1)"))
    assertEq("clamp-hi", 2, MonokMediaPreviewService.clampIndex(99, 3))
    assertEq("clamp-lo", 0, MonokMediaPreviewService.clampIndex(-4, 3))

    // 3. WheelPicker normalization
    val cols = listOf(
        listOf(WheelPickerOption("a", "A"), WheelPickerOption("b", "B")),
        listOf(WheelPickerOption("1", "1")),
        emptyList()
    )
    assertEq("wheel-norm", listOf(1, 0, 0), MonokWheelPickerService.normalizeIndices(listOf(99, -5), cols))

    // 4. ToastQueue bounds & dismiss
    val q = MonokToastQueue(maxVisible = 2)
    q.enqueue(NativeToastMessage("1", "One", NativeToastTone.INFO, 10))
    q.enqueue(NativeToastMessage("2", "Two", NativeToastTone.SUCCESS, 1200))
    val snap = q.enqueue(NativeToastMessage("3", "Three", NativeToastTone.WARNING, 1500))
    assertEq("toast-ids", listOf("3", "2"), snap.map { it.id })
    assertEq("toast-clamp", 500, NativeToastMessage("c", "x", rawDurationMs = 10).durationMs)
    assertEq("toast-dismiss", listOf("2"), q.dismiss("3").map { it.id })

    // 5. ThemePayload fromMap NaN/negative radius guard
    val tp = MonokThemePayload.fromMap(
        mapOf(
            "mode" to "light",
            "isDark" to false,
            "canvas" to "#F2F3F7",
            "surface" to "#FFFFFF",
            "fgPrimary" to "#111318",
            "fgSecondary" to "#5D6472",
            "actionBackground" to "#0062D6",
            "actionForeground" to "#FFFFFF",
            "destructive" to "#C4341E",
            "radiusCard" to Double.NaN
        )
    )
    assertEq("theme-radius-fallback", 16.0, tp?.radiusCard)

    // 6. ThemePayload pure Kotlin hex -> Android ARGB normalization (avoids android.jar Color stub)
    assertEq("hex-rgb", "#FFFF8800", MonokThemePayload.toAndroidArgbHex("#f80"))
    assertEq("hex-rrggbb", "#FF0062D6", MonokThemePayload.toAndroidArgbHex("  #0062d6  "))
    assertEq("hex-rrggbbaa-rotate", "#80112233", MonokThemePayload.toAndroidArgbHex("#11223380"))
    assertEq("hex-no-hash", "#CCFFFFFF", MonokThemePayload.toAndroidArgbHex("ffffffcc"))
    assertEq("hex-invalid-len", null, MonokThemePayload.toAndroidArgbHex("#12345"))
    assertEq("hex-invalid-char", null, MonokThemePayload.toAndroidArgbHex("#12GG56"))
    assertEq("hex-blank", null, MonokThemePayload.toAndroidArgbHex("   "))
    assertEq("hex-null", null, MonokThemePayload.toAndroidArgbHex(null))

    // 7. DatePicker time parsing & formatting parity with iOS
    assertEq("time-valid", MonokDatePickerService.TimeParts(14, 30), MonokDatePickerService.parseIsoTime("14:30"))
    assertEq("time-bad-hour", null, MonokDatePickerService.parseIsoTime("24:00"))
    assertEq("time-bad-min", null, MonokDatePickerService.parseIsoTime("12:60"))
    assertEq("time-format-clamp", "23:59", MonokDatePickerService.formatIsoTime(99, 75))

    // 8. ShareService URL security & payload builder parity with iOS
    assertEq("share-https", "https://monok.ui/m", validateShareUrl("  https://monok.ui/m  "))
    assertEq("share-http", "http://example.com", validateShareUrl("http://example.com"))
    assertEq("share-block-js", null, validateShareUrl("javascript:alert(1)"))
    assertEq("share-block-file", null, validateShareUrl("file:///etc/passwd"))
    assertEq("share-empty", null, buildShareBody(ShareRequest("s1", text = "   ", url = "data:text/html,hi")))
    assertEq(
        "share-combined",
        "Check Monok\nhttps://monok.ui",
        buildShareBody(ShareRequest("s2", text = "Check Monok", url = "https://monok.ui"))
    )

    println("KOTLIN_JVM_RUNTIME_TESTS_PASSED=32")
}
