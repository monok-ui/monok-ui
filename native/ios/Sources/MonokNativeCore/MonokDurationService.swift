import Foundation

/// Pure Foundation humanized millisecond duration formatter matching `@monok-ui/core`
/// `formatDurationMs`. Zero third-party SDK, RN, or UTS imports.
public final class MonokDurationService: Sendable {
    public static let shared = MonokDurationService()

    private static let units: [(ms: Int64, compact: String, verbose: String)] = [
        (86_400_000, "d", "day"),
        (3_600_000, "h", "hr"),
        (60_000, "m", "min"),
        (1_000, "s", "sec"),
        (1, "ms", "ms")
    ]

    public init() {}

    public static func formatMs(_ valueMs: Double, maxUnits: Int = 2, compact: Bool = true) -> String {
        guard valueMs.isFinite else { return compact ? "0ms" : "0 ms" }
        let safeMs = Int64(max(0, floor(abs(valueMs))))
        let cap = max(1, maxUnits)
        if safeMs == 0 { return compact ? "0ms" : "0 ms" }

        var remaining = safeMs
        var parts: [String] = []
        for unit in units {
            if remaining >= unit.ms || (unit.ms == 1 && parts.isEmpty) {
                let count = remaining / unit.ms
                remaining %= unit.ms
                parts.append(compact ? "\(count)\(unit.compact)" : "\(count) \(unit.verbose)")
                if parts.count >= cap { break }
            }
        }
        return parts.joined(separator: " ")
    }
}
