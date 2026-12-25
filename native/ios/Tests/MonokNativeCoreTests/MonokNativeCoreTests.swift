import XCTest
@testable import MonokNativeCore

final class MonokNativeCoreTests: XCTestCase {
    func testThemePayloadHexParsing() {
        let rgba = MonokThemePayload.parseHexRGBA("#0062D6")
        XCTAssertNotNil(rgba)
        XCTAssertEqual(rgba?.r ?? 0, 0.0, accuracy: 0.01)
        XCTAssertEqual(rgba?.g ?? 0, 98.0 / 255.0, accuracy: 0.01)
        XCTAssertEqual(rgba?.b ?? 0, 214.0 / 255.0, accuracy: 0.01)
        XCTAssertEqual(rgba?.a ?? 0, 1.0, accuracy: 0.001)

        let shortRgb = MonokThemePayload.parseHexRGBA("#FFF")
        XCTAssertNotNil(shortRgb)
        XCTAssertEqual(shortRgb?.r ?? 0, 1.0, accuracy: 0.001)

        let withAlpha = MonokThemePayload.parseHexRGBA("#11131880")
        XCTAssertNotNil(withAlpha)
        XCTAssertEqual(withAlpha?.a ?? 0, 128.0 / 255.0, accuracy: 0.01)

        XCTAssertNil(MonokThemePayload.parseHexRGBA("invalid"))
        XCTAssertNil(MonokThemePayload.parseHexRGBA("#12"))
    }

    func testThemePayloadCodableAndDictionaryRoundTrip() throws {
        let payload = MonokThemePayload(
            mode: "light",
            isDark: false,
            canvas: "#F2F3F7",
            surface: "#FFFFFF",
            fgPrimary: "#111318",
            fgSecondary: "#5D6472",
            actionBackground: "#0062D6",
            actionForeground: "#FFFFFF",
            destructive: "#C4341E",
            radiusCard: 22
        )
        let encoded = try JSONEncoder().encode(payload)
        let decoded = try JSONDecoder().decode(MonokThemePayload.self, from: encoded)
        XCTAssertEqual(decoded, payload)

        let fromDict = MonokThemePayload.decode(from: payload.toDictionary())
        XCTAssertEqual(fromDict, payload)
    }

    func testActionSheetRequestPreservesPresentationIdAndDismissFlag() {
        let item = ActionSheetItem(id: "archive", label: "Archive", style: .default, disabled: false)
        let request = ActionSheetRequest(
            presentationId: "sheet-42",
            title: "Actions",
            message: "Choose one",
            items: [item],
            allowInteractiveDismiss: false
        )
        XCTAssertEqual(request.presentationId, "sheet-42")
        XCTAssertFalse(request.allowInteractiveDismiss)
        XCTAssertEqual(request.items.count, 1)
    }

    func testDismissIgnoresStalePresentationId() {
        let service = MonokActionSheetService()
        XCTAssertNil(service.currentPresentationId())
        service.dismiss(presentationId: "non-existent", reason: .programmatic)
        XCTAssertNil(service.currentPresentationId())
    }

    func testAlertRequestCodableAndDurationClamp() throws {
        let req = AlertRequest(
            presentationId: "alert-7",
            title: "Delete component?",
            message: "This removes local manifest references.",
            confirmLabel: "Delete",
            cancelLabel: "Cancel",
            destructive: true
        )
        let decoded = try JSONDecoder().decode(AlertRequest.self, from: JSONEncoder().encode(req))
        XCTAssertEqual(decoded, req)
        XCTAssertTrue(decoded.destructive)

        let msg = NativeToastMessage(id: "t1", text: "Saved", tone: .success, durationMs: 10)
        XCTAssertEqual(msg.durationMs, 500)
    }

    func testToastQueueBoundsAndDismiss() {
        let queue = MonokToastQueue(maxVisible: 2)
        _ = queue.enqueue(NativeToastMessage(id: "1", text: "First"))
        _ = queue.enqueue(NativeToastMessage(id: "2", text: "Second"))
        let snap = queue.enqueue(NativeToastMessage(id: "3", text: "Third"))
        XCTAssertEqual(snap.map { $0.id }, ["3", "2"])

        let afterDismiss = queue.dismiss(id: "3")
        XCTAssertEqual(afterDismiss.map { $0.id }, ["2"])
    }

    func testDatePickerIsoValidationAndClamping() throws {
        XCTAssertEqual(
            MonokDatePickerService.parseIsoDate("2024-02-29"),
            DatePickerParts(year: 2024, month: 2, day: 29)
        )
        XCTAssertNil(MonokDatePickerService.parseIsoDate("2026-02-29")) // not leap year
        XCTAssertNil(MonokDatePickerService.parseIsoDate("2026-13-01"))
        XCTAssertEqual(
            MonokDatePickerService.clampIsoDate(
                valueIso: "2026-11-01",
                minIso: "2026-12-01",
                maxIso: "2026-12-31"
            ),
            "2026-12-01"
        )
        XCTAssertEqual(
            MonokDatePickerService.clampIsoDate(
                valueIso: "2027-01-10",
                minIso: "2026-12-01",
                maxIso: "2026-12-31"
            ),
            "2026-12-31"
        )

        let req = DatePickerRequest(
            presentationId: "dp-1",
            mode: .date,
            valueIso: "2026-12-26",
            minIso: "2026-12-01",
            maxIso: "2026-12-31",
            title: "Select date"
        )
        let decoded = try JSONDecoder().decode(DatePickerRequest.self, from: JSONEncoder().encode(req))
        XCTAssertEqual(decoded, req)
    }

    func testMediaPreviewAndWheelPickerNormalization() {
        XCTAssertTrue(MonokMediaPreviewService.isAllowedMediaUrl("https://monok.ui/a.png"))
        XCTAssertFalse(MonokMediaPreviewService.isAllowedMediaUrl("javascript:alert(1)"))
        XCTAssertEqual(MonokMediaPreviewService.clampIndex(9, count: 3), 2)
        XCTAssertEqual(MonokMediaPreviewService.clampIndex(-2, count: 3), 0)

        let cols = [
            [WheelPickerOption(value: "a", label: "A"), WheelPickerOption(value: "b", label: "B")],
            [WheelPickerOption(value: "1", label: "1")],
        ]
        XCTAssertEqual(MonokWheelPickerService.normalizeIndices([99, -5], columns: cols), [1, 0])
    }

    func testDatePickerModeFormatting() throws {
        XCTAssertEqual(MonokDatePickerService.dateFormat(for: .date), "yyyy-MM-dd")
        XCTAssertEqual(MonokDatePickerService.dateFormat(for: .time), "HH:mm")
        XCTAssertEqual(MonokDatePickerService.dateFormat(for: .datetime), "yyyy-MM-dd'T'HH:mm")

        let utc = TimeZone(secondsFromGMT: 0)!
        let dtFormatter = MonokDatePickerService.makeFormatter(for: .datetime, timeZone: utc)
        let sample = try XCTUnwrap(dtFormatter.date(from: "2026-12-26T14:30"))
        XCTAssertEqual(
            MonokDatePickerService.formatOutput(date: sample, mode: .time, minIso: nil, maxIso: nil, timeZone: utc),
            "14:30"
        )
        XCTAssertEqual(
            MonokDatePickerService.formatOutput(date: sample, mode: .datetime, minIso: nil, maxIso: nil, timeZone: utc),
            "2026-12-26T14:30"
        )
        XCTAssertEqual(
            MonokDatePickerService.formatOutput(date: sample, mode: .date, minIso: "2026-12-28", maxIso: nil, timeZone: utc),
            "2026-12-28"
        )
    }

    func testShareRequestValidationBlocksUnsafeSchemes() throws {
        let valid = ShareRequest(
            presentationId: "sh-1",
            title: "Monok UI",
            text: "Check out Sculpted Solid",
            url: "https://monok.ui/marketplace"
        )
        XCTAssertTrue(valid.hasValidPayload)
        XCTAssertEqual(valid.validatedURL()?.host, "monok.ui")

        let unsafe = ShareRequest(presentationId: "sh-2", url: "javascript:alert(1)")
        XCTAssertNil(unsafe.validatedURL())
        XCTAssertFalse(unsafe.hasValidPayload)

        let empty = ShareRequest(presentationId: "sh-3", text: "   ", url: "file:///etc/passwd")
        XCTAssertFalse(empty.hasValidPayload)

        let decoded = try JSONDecoder().decode(ShareRequest.self, from: JSONEncoder().encode(valid))
        XCTAssertEqual(decoded, valid)
    }
}
