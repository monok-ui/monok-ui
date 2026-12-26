import Foundation

public struct LocaleSnapshot: Codable, Equatable, Sendable {
    public let languageTag: String
    public let languageCode: String
    public let regionCode: String?
    public let isRTL: Bool
    public let uses24HourClock: Bool
    public let currencyCode: String?

    public init(
        languageTag: String,
        languageCode: String,
        regionCode: String?,
        isRTL: Bool,
        uses24HourClock: Bool,
        currencyCode: String?
    ) {
        self.languageTag = languageTag
        self.languageCode = languageCode
        self.regionCode = regionCode
        self.isRTL = isRTL
        self.uses24HourClock = uses24HourClock
        self.currencyCode = currencyCode
    }
}

/// Pure Foundation localization snapshot service inspired by `expo-localization`.
/// Zero React Native or uni-app UTS imports.
public final class MonokLocaleService: @unchecked Sendable {
    public static let shared = MonokLocaleService()

    private static let rtlLanguages: Set<String> = [
        "ar", "he", "iw", "fa", "ur", "ps", "ckb", "dv", "yi"
    ]

    public init() {}

    public static func isRtlLanguageCode(_ code: String?) -> Bool {
        guard let raw = code?.trimmingCharacters(in: .whitespacesAndNewlines).lowercased(),
              !raw.isEmpty else {
            return false
        }
        let primary = raw.split(whereSeparator: { $0 == "-" || $0 == "_" }).first.map(String.init) ?? raw
        return rtlLanguages.contains(primary)
    }

    public static func normalizeTag(_ raw: String?) -> String {
        let trimmed = (raw ?? "").trimmingCharacters(in: .whitespacesAndNewlines).replacingOccurrences(of: "_", with: "-")
        return trimmed.isEmpty ? "en-US" : trimmed
    }

    public func currentSnapshot(locale: Locale = .current) -> LocaleSnapshot {
        let tag = Self.normalizeTag(locale.identifier)
        let parts = tag.split(separator: "-").map(String.init)
        let lang = (parts.first ?? "en").lowercased()
        let region = parts.count > 1 ? parts[1].uppercased() : nil
        let hourFormat = DateFormatter.dateFormat(fromTemplate: "j", options: 0, locale: locale) ?? ""
        let uses24 = !hourFormat.contains("a")
        let currency: String?
        if #available(macOS 13, iOS 16, *) {
            currency = locale.currency?.identifier
        } else {
            currency = locale.currencyCode
        }
        return LocaleSnapshot(
            languageTag: tag,
            languageCode: lang,
            regionCode: region,
            isRTL: Self.isRtlLanguageCode(lang),
            uses24HourClock: uses24,
            currencyCode: currency
        )
    }
}
