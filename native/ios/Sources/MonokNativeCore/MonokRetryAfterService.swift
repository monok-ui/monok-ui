import Foundation

/// Pure Foundation RFC 9110 `Retry-After` `delta-seconds` parser & clamp helper.
/// Zero third-party SDK, RN, or UTS imports.
public final class MonokRetryAfterService: Sendable {
    public static let shared = MonokRetryAfterService()

    public init() {}

    /// Parses a non-negative decimal integer `delta-seconds` header value into clamped seconds
    /// (`0 ... maxSeconds`). Returns `nil` for malformed or negative strings.
    public static func parseDeltaSeconds(_ raw: String, maxSeconds: Int = 86_400) -> Int? {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty,
              trimmed.unicodeScalars.allSatisfy({ $0.value >= 0x30 && $0.value <= 0x39 }),
              let parsed = Int(trimmed) else {
            return nil
        }
        let cap = max(0, maxSeconds)
        return min(cap, max(0, parsed))
    }
}
