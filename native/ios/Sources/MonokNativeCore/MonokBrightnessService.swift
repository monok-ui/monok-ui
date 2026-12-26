import Foundation

#if canImport(UIKit)
import UIKit
#endif

public struct BrightnessSnapshot: Codable, Equatable, Sendable {
    public let currentLevel: Double?
    public let savedLevel: Double?
    public let isOverridden: Bool

    public init(currentLevel: Double?, savedLevel: Double?, isOverridden: Bool) {
        self.currentLevel = currentLevel
        self.savedLevel = savedLevel
        self.isOverridden = isOverridden
    }
}

/// Pure Foundation screen-brightness override manager with original-baseline restoration.
/// Repeated `saveAndSet()` calls preserve the first saved level so ticket/QR boosts never
/// strand users at 100% brightness. Zero React Native or uni-app UTS imports.
public final class MonokBrightnessService: @unchecked Sendable {
    public static let shared = MonokBrightnessService()

    private let lock = NSLock()
    private var savedLevel: Double?
    private var overriddenLevel: Double?
    private let readSystemLevel: @Sendable () -> Double?
    private let writeSystemLevel: @Sendable (Double) -> Void

    public init(
        readSystemLevel: (@Sendable () -> Double?)? = nil,
        writeSystemLevel: (@Sendable (Double) -> Void)? = nil
    ) {
        self.readSystemLevel = readSystemLevel ?? {
            #if canImport(UIKit) && !os(watchOS)
            if Thread.isMainThread {
                return Double(UIScreen.main.brightness)
            }
            return nil
            #else
            return nil
            #endif
        }
        self.writeSystemLevel = writeSystemLevel ?? { level in
            #if canImport(UIKit) && !os(watchOS)
            let apply = {
                UIScreen.main.brightness = CGFloat(level)
            }
            if Thread.isMainThread {
                apply()
            } else {
                DispatchQueue.main.async(execute: apply)
            }
            #else
            _ = level
            #endif
        }
    }

    public static func clampLevel(_ raw: Double) -> Double? {
        guard raw.isFinite else { return nil }
        return min(1.0, max(0.0, raw))
    }

    @discardableResult
    public func saveAndSet(level raw: Double) -> BrightnessSnapshot {
        guard let clamped = Self.clampLevel(raw) else {
            return snapshot()
        }
        lock.lock()
        if savedLevel == nil {
            savedLevel = readSystemLevel()
        }
        overriddenLevel = clamped
        let snap = BrightnessSnapshot(
            currentLevel: clamped,
            savedLevel: savedLevel,
            isOverridden: true
        )
        lock.unlock()
        writeSystemLevel(clamped)
        return snap
    }

    @discardableResult
    public func restore() -> BrightnessSnapshot {
        lock.lock()
        let toRestore = savedLevel
        savedLevel = nil
        overriddenLevel = nil
        lock.unlock()
        if let level = toRestore {
            writeSystemLevel(level)
        }
        return BrightnessSnapshot(
            currentLevel: toRestore ?? readSystemLevel(),
            savedLevel: nil,
            isOverridden: false
        )
    }

    public func snapshot() -> BrightnessSnapshot {
        lock.lock()
        defer { lock.unlock() }
        return BrightnessSnapshot(
            currentLevel: overriddenLevel ?? readSystemLevel(),
            savedLevel: savedLevel,
            isOverridden: overriddenLevel != nil
        )
    }
}
