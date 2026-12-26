import Foundation

public struct MonokParsedETag: Equatable, Sendable {
    public let opaqueTag: String
    public let isWeak: Bool

    public init(opaqueTag: String, isWeak: Bool) {
        self.opaqueTag = opaqueTag
        self.isWeak = isWeak
    }
}

/// Pure Foundation RFC 9110 Section 8.8.3 / 13.1.2 ETag parser & If-None-Match weak matcher (#40 milestone).
/// Zero third-party SDK, RN, or UTS imports.
public final class MonokETagService: Sendable {
    public static let shared = MonokETagService()

    public init() {}

    public static func parse(_ raw: String) -> MonokParsedETag? {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return nil }
        var isWeak = false
        var slice = trimmed
        if slice.hasPrefix("W/") {
            isWeak = true
            slice = String(slice.dropFirst(2))
        }
        guard slice.count >= 2, slice.hasPrefix("\""), slice.hasSuffix("\"") else { return nil }
        let inner = String(slice.dropFirst().dropLast())
        for b in inner.utf8 {
            if b == 0x22 || b == 0x5C || b < 0x21 || b == 0x7F { return nil }
        }
        return MonokParsedETag(opaqueTag: inner, isWeak: isWeak)
    }

    public static func matchesWeak(_ a: String, _ b: String) -> Bool {
        guard let pa = parse(a), let pb = parse(b) else { return false }
        return pa.opaqueTag == pb.opaqueTag
    }

    /// Evaluates HTTP `If-None-Match` against `currentETag` using RFC 9110 weak comparison.
    public static func matchesIfNoneMatch(header: String, currentETag: String) -> Bool {
        let h = header.trimmingCharacters(in: .whitespacesAndNewlines)
        if h == "*" { return true }
        guard let current = parse(currentETag) else { return false }
        for part in h.split(separator: ",") {
            if let candidate = parse(String(part)), candidate.opaqueTag == current.opaqueTag {
                return true
            }
        }
        return false
    }
}
