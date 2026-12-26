import Foundation

/// Pure Foundation URL slug & cross-OS safe filename sanitizer (handles Windows reserved
/// device names, path separators, and length limits). Zero third-party SDK, RN, or UTS imports.
public final class MonokSlugService: Sendable {
    public static let shared = MonokSlugService()

    private static let windowsReserved: Set<String> = [
        "con", "prn", "aux", "nul",
        "com1", "com2", "com3", "com4", "com5", "com6", "com7", "com8", "com9",
        "lpt1", "lpt2", "lpt3", "lpt4", "lpt5", "lpt6", "lpt7", "lpt8", "lpt9"
    ]

    public init() {}

    public static func slugify(_ raw: String, maxLength: Int = 64) -> String {
        let cap = max(1, maxLength)
        var result = ""
        var prevDash = false
        for scalar in raw.lowercased().unicodeScalars {
            let v = scalar.value
            if (v >= 0x61 && v <= 0x7a) || (v >= 0x30 && v <= 0x39) {
                result.unicodeScalars.append(scalar)
                prevDash = false
            } else if !prevDash && !result.isEmpty {
                result.append("-")
                prevDash = true
            }
        }
        while result.hasSuffix("-") { result.removeLast() }
        if result.count > cap {
            result = String(result.prefix(cap))
            while result.hasSuffix("-") { result.removeLast() }
        }
        return result
    }

    public static func sanitizeFilename(_ raw: String, fallback: String = "export") -> String {
        let forbidden: Set<Character> = ["/", "\\", ":", "*", "?", "\"", "<", ">", "|"]
        var cleaned = raw.trimmingCharacters(in: .whitespacesAndNewlines)
            .filter { ch in
                !forbidden.contains(ch) && ch.unicodeScalars.allSatisfy { $0.value >= 0x20 && $0.value != 0x7f }
            }
        while cleaned.hasSuffix(".") || cleaned.hasSuffix(" ") {
            cleaned.removeLast()
        }
        if cleaned.isEmpty { cleaned = fallback }
        let stem = cleaned.split(separator: ".", maxSplits: 1, omittingEmptySubsequences: false).first.map(String.init)?.lowercased() ?? ""
        if windowsReserved.contains(stem) {
            cleaned = "_" + cleaned
        }
        return cleaned.count > 120 ? String(cleaned.prefix(120)) : cleaned
    }
}
