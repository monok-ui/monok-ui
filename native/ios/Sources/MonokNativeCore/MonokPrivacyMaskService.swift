import Foundation

/// Pure Foundation PII & secret masking helpers so native sheets, alerts, and diagnostic
/// rows redact emails, cards, and tokens consistently with `@monok-ui/core`.
public final class MonokPrivacyMaskService: Sendable {
    public static let shared = MonokPrivacyMaskService()

    public init() {}

    public static func maskLast4(_ raw: String, maskChar: String = "•") -> String {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return "" }
        let chars = Array(trimmed)
        if chars.count <= 4 {
            return String(repeating: maskChar, count: chars.count)
        }
        return String(repeating: maskChar, count: 4) + " " + String(chars.suffix(4))
    }

    public static func maskEmail(_ raw: String) -> String {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        let parts = trimmed.split(separator: "@", maxSplits: 1, omittingEmptySubsequences: false)
        guard parts.count == 2, !parts[0].isEmpty, !parts[1].isEmpty else {
            return maskSecret(trimmed, visiblePrefix: 0, visibleSuffix: 0)
        }
        let local = Array(parts[0])
        let head = local.count <= 1 ? "*" : String(local[0]) + "***"
        return "\(head)@\(parts[1])"
    }

    public static func maskSecret(_ raw: String, visiblePrefix: Int = 3, visibleSuffix: Int = 4) -> String {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return "" }
        let chars = Array(trimmed)
        let pre = max(0, visiblePrefix)
        let suf = max(0, visibleSuffix)
        if chars.count <= pre + suf + 2 {
            return String(repeating: "•", count: max(4, chars.count))
        }
        let start = pre > 0 ? String(chars.prefix(pre)) : ""
        let end = suf > 0 ? String(chars.suffix(suf)) : ""
        return "\(start)••••\(end)"
    }
}
