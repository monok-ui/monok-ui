import Foundation

public struct KeyboardInsetSnapshot: Codable, Equatable, Sendable {
    public let isVisible: Bool
    public let heightPx: Double
    public let animationDurationMs: Int

    public init(heightPx: Double, animationDurationMs: Int = 250) {
        let safeHeight = heightPx.isFinite && heightPx > 0 ? heightPx : 0
        let safeDuration = min(1000, max(0, animationDurationMs))
        self.heightPx = safeHeight
        self.isVisible = safeHeight > 0
        self.animationDurationMs = safeDuration
    }
}

/// Pure Foundation soft-keyboard geometry & animation tracker matching Android `WindowInsets.Type.ime()`.
/// Zero third-party SDK, React Native, or uni-app UTS imports.
public final class MonokKeyboardService: @unchecked Sendable {
    public static let shared = MonokKeyboardService()

    private let lock = NSLock()
    private var current = KeyboardInsetSnapshot(heightPx: 0, animationDurationMs: 250)

    public init() {}

    public static func normalize(heightPx: Double, animationDurationMs: Int = 250) -> KeyboardInsetSnapshot {
        return KeyboardInsetSnapshot(heightPx: heightPx, animationDurationMs: animationDurationMs)
    }

    @discardableResult
    public func update(heightPx: Double, animationDurationMs: Int = 250) -> KeyboardInsetSnapshot {
        let next = Self.normalize(heightPx: heightPx, animationDurationMs: animationDurationMs)
        lock.lock()
        current = next
        lock.unlock()
        return next
    }

    public func snapshot() -> KeyboardInsetSnapshot {
        lock.lock()
        defer { lock.unlock() }
        return current
    }
}
