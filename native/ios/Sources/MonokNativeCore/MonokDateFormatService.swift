import Foundation

public enum MonokDayBucket: String, Codable, Equatable, Sendable {
    case today
    case tomorrow
    case yesterday
    case past
    case future
    case invalid
}

public struct ParsedIsoDate: Codable, Equatable, Sendable {
    public let isValid: Bool
    public let year: Int
    public let month: Int
    public let day: Int
    public let canonical: String?
}

/// Pure Foundation strict Gregorian ISO-8601 `YYYY-MM-DD` validator & day-bucket classifier
/// (rejects calendar rollover like `2026-02-31`). Zero third-party SDK, RN, or UTS imports.
public final class MonokDateFormatService: Sendable {
    public static let shared = MonokDateFormatService()

    public init() {}

    public static func isLeapYear(_ year: Int) -> Bool {
        return (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)
    }

    public static func daysInMonth(year: Int, month: Int) -> Int {
        switch month {
        case 1, 3, 5, 7, 8, 10, 12: return 31
        case 4, 6, 9, 11: return 30
        case 2: return isLeapYear(year) ? 29 : 28
        default: return 0
        }
    }

    public static func parseIsoDate(_ raw: String) -> ParsedIsoDate {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        let parts = trimmed.split(separator: "-", omittingEmptySubsequences: false)
        guard parts.count == 3,
              parts[0].count == 4, parts[1].count == 2, parts[2].count == 2,
              parts.allSatisfy({ $0.unicodeScalars.allSatisfy { $0.value >= 0x30 && $0.value <= 0x39 } }),
              let y = Int(parts[0]), let m = Int(parts[1]), let d = Int(parts[2]),
              y >= 1, y <= 9999, m >= 1, m <= 12,
              d >= 1, d <= daysInMonth(year: y, month: m) else {
            return ParsedIsoDate(isValid: false, year: 0, month: 0, day: 0, canonical: nil)
        }
        return ParsedIsoDate(isValid: true, year: y, month: m, day: d, canonical: trimmed)
    }

    public static func classifyDayOffset(deltaDays: Int) -> MonokDayBucket {
        switch deltaDays {
        case 0: return .today
        case 1: return .tomorrow
        case -1: return .yesterday
        case ..<(-1): return .past
        default: return .future
        }
    }
}
