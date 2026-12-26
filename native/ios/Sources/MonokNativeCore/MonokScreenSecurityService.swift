import Foundation

#if canImport(UIKit)
import UIKit
#endif

public struct ScreenSecuritySnapshot: Codable, Equatable, Sendable {
    public let isProtected: Bool
    public let activeTags: [String]
    public let isScreenCaptured: Bool

    public init(isProtected: Bool, activeTags: [String], isScreenCaptured: Bool) {
        self.isProtected = isProtected
        self.activeTags = activeTags
        self.isScreenCaptured = isScreenCaptured
    }
}

/// Pure Foundation tag-based ref-counted screen-capture protection manager inspired by `expo-screen-capture`.
/// Prevents sensitive screens (OTP, API keys, payments) from disabling protection prematurely when another
/// secure screen remains mounted. Zero React Native or uni-app UTS imports.
public final class MonokScreenSecurityService: @unchecked Sendable {
    public static let shared = MonokScreenSecurityService()

    private let lock = NSLock()
    private var tags: Set<String> = []
    private let applyProtection: @Sendable (Bool) -> Void
    private let readCaptured: @Sendable () -> Bool

    public init(
        applyProtection: (@Sendable (Bool) -> Void)? = nil,
        readCaptured: (@Sendable () -> Bool)? = nil
    ) {
        self.applyProtection = applyProtection ?? { _ in }
        self.readCaptured = readCaptured ?? {
            #if canImport(UIKit) && !os(watchOS)
            if Thread.isMainThread {
                return UIScreen.main.isCaptured
            }
            return false
            #else
            return false
            #endif
        }
    }

    public static func normalizeTag(_ raw: String?) -> String {
        let trimmed = (raw ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? "default" : trimmed
    }

    @discardableResult
    public func enable(tag: String? = nil) -> ScreenSecuritySnapshot {
        let key = Self.normalizeTag(tag)
        let (shouldNotify, snap): (Bool, ScreenSecuritySnapshot) = {
            lock.lock()
            defer { lock.unlock() }
            let was = !tags.isEmpty
            tags.insert(key)
            let now = !tags.isEmpty
            return (was != now, ScreenSecuritySnapshot(isProtected: now, activeTags: tags.sorted(), isScreenCaptured: readCaptured()))
        }()
        if shouldNotify { applyProtection(true) }
        return snap
    }

    @discardableResult
    public func disable(tag: String? = nil) -> ScreenSecuritySnapshot {
        let key = Self.normalizeTag(tag)
        let (shouldNotify, snap): (Bool, ScreenSecuritySnapshot) = {
            lock.lock()
            defer { lock.unlock() }
            let was = !tags.isEmpty
            tags.remove(key)
            let now = !tags.isEmpty
            return (was != now, ScreenSecuritySnapshot(isProtected: now, activeTags: tags.sorted(), isScreenCaptured: readCaptured()))
        }()
        if shouldNotify { applyProtection(false) }
        return snap
    }

    @discardableResult
    public func releaseAll() -> ScreenSecuritySnapshot {
        let (shouldNotify, snap): (Bool, ScreenSecuritySnapshot) = {
            lock.lock()
            defer { lock.unlock() }
            let was = !tags.isEmpty
            tags.removeAll()
            return (was, ScreenSecuritySnapshot(isProtected: false, activeTags: [], isScreenCaptured: readCaptured()))
        }()
        if shouldNotify { applyProtection(false) }
        return snap
    }

    public func snapshot() -> ScreenSecuritySnapshot {
        lock.lock()
        defer { lock.unlock() }
        return ScreenSecuritySnapshot(
            isProtected: !tags.isEmpty,
            activeTags: tags.sorted(),
            isScreenCaptured: readCaptured()
        )
    }
}
