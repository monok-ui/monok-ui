import Foundation

public enum DatePickerMode: String, Codable, Sendable {
    case date
    case time
    case datetime
}

public struct DatePickerRequest: Codable, Equatable, Sendable {
    public let presentationId: String
    public let mode: DatePickerMode
    public let valueIso: String?
    public let minIso: String?
    public let maxIso: String?
    public let title: String?
    public let theme: MonokThemePayload?

    public init(
        presentationId: String,
        mode: DatePickerMode = .date,
        valueIso: String? = nil,
        minIso: String? = nil,
        maxIso: String? = nil,
        title: String? = nil,
        theme: MonokThemePayload? = nil
    ) {
        self.presentationId = presentationId
        self.mode = mode
        self.valueIso = valueIso
        self.minIso = minIso
        self.maxIso = maxIso
        self.title = title
        self.theme = theme
    }
}

public enum DatePickerOutcome: String, Codable, Sendable {
    case selected
    case cancelled
    case unavailable
}

public struct DatePickerParts: Equatable, Sendable {
    public let year: Int
    public let month: Int
    public let day: Int

    public init(year: Int, month: Int, day: Int) {
        self.year = year
        self.month = month
        self.day = day
    }
}

/// Shared pure-Swift ISO-8601 date validation, clamping, and contract matching Android `MonokDatePickerService`.
/// Zero React Native or uni-app UTS imports.
public final class MonokDatePickerService: @unchecked Sendable {
    public static let shared = MonokDatePickerService()

    public init() {}

    public static func daysInMonth(year: Int, month: Int) -> Int {
        switch month {
        case 2:
            return ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0) ? 29 : 28
        case 4, 6, 9, 11:
            return 30
        default:
            return 31
        }
    }

    public static func parseIsoDate(_ iso: String?) -> DatePickerParts? {
        guard let iso else { return nil }
        let trimmed = iso.trimmingCharacters(in: .whitespacesAndNewlines)
        let parts = trimmed.split(separator: "-")
        guard parts.count == 3,
              parts[0].count == 4,
              parts[1].count == 2,
              parts[2].count == 2,
              let year = Int(parts[0]),
              let month = Int(parts[1]),
              let day = Int(parts[2]),
              (1...12).contains(month),
              (1...daysInMonth(year: year, month: month)).contains(day) else {
            return nil
        }
        return DatePickerParts(year: year, month: month, day: day)
    }

    public static func formatIsoDate(year: Int, month: Int, day: Int) -> String {
        let safeMonth = min(12, max(1, month))
        let safeDay = min(daysInMonth(year: year, month: safeMonth), max(1, day))
        return String(format: "%04d-%02d-%02d", year, safeMonth, safeDay)
    }

    public static func clampIsoDate(valueIso: String, minIso: String?, maxIso: String?) -> String {
        var result = valueIso
        if let minParts = parseIsoDate(minIso) {
            let minStr = formatIsoDate(year: minParts.year, month: minParts.month, day: minParts.day)
            if result < minStr { result = minStr }
        }
        if let maxParts = parseIsoDate(maxIso) {
            let maxStr = formatIsoDate(year: maxParts.year, month: maxParts.month, day: maxParts.day)
            if result > maxStr { result = maxStr }
        }
        return result
    }
}
