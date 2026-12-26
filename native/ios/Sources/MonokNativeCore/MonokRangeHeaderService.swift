import Foundation

public struct MonokByteRange: Equatable, Sendable {
    public let start: Int64
    public let end: Int64
    public let length: Int64
    public let contentRange: String

    public init(start: Int64, end: Int64, length: Int64, contentRange: String) {
        self.start = start
        self.end = end
        self.length = length
        self.contentRange = contentRange
    }
}

/// Pure Foundation RFC 9110 Section 14.1.2 single byte-range parser (#45 milestone).
/// Zero third-party SDK, RN, or UTS imports.
public final class MonokRangeHeaderService: Sendable {
    public static let shared = MonokRangeHeaderService()

    public init() {}

    public static func parse(_ header: String, totalLength: Int64) -> MonokByteRange? {
        guard totalLength > 0 else { return nil }
        let trimmed = header.trimmingCharacters(in: .whitespacesAndNewlines)
        guard trimmed.lowercased().hasPrefix("bytes=") else { return nil }
        let spec = String(trimmed.dropFirst(6))
        let parts = spec.split(separator: "-", omittingEmptySubsequences: false)
        guard parts.count == 2 else { return nil }
        let startRaw = String(parts[0])
        let endRaw = String(parts[1])
        guard !startRaw.isEmpty || !endRaw.isEmpty else { return nil }
        guard startRaw.allSatisfy({ $0 >= "0" && $0 <= "9" }),
              endRaw.allSatisfy({ $0 >= "0" && $0 <= "9" }) else { return nil }

        let start: Int64
        let end: Int64
        if startRaw.isEmpty {
            guard let suffix = Int64(endRaw), suffix > 0 else { return nil }
            start = max(0, totalLength - suffix)
            end = totalLength - 1
        } else {
            guard let s = Int64(startRaw), s >= 0, s < totalLength else { return nil }
            start = s
            if endRaw.isEmpty {
                end = totalLength - 1
            } else {
                guard let e = Int64(endRaw), e >= start else { return nil }
                end = min(e, totalLength - 1)
            }
        }
        return MonokByteRange(
            start: start,
            end: end,
            length: end - start + 1,
            contentRange: "bytes \(start)-\(end)/\(totalLength)"
        )
    }
}
