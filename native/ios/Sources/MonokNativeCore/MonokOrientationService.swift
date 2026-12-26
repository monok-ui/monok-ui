import Foundation

#if canImport(UIKit)
import UIKit
#endif

public enum OrientationLock: String, Codable, Equatable, Sendable {
    case unlocked
    case portrait
    case portraitUpsideDown = "portrait_upside_down"
    case landscape
    case landscapeLeft = "landscape_left"
    case landscapeRight = "landscape_right"
    case all

    public var isPortraitLocked: Bool {
        return self == .portrait || self == .portraitUpsideDown
    }

    public var isLandscapeLocked: Bool {
        return self == .landscape || self == .landscapeLeft || self == .landscapeRight
    }
}

public struct OrientationSnapshot: Codable, Equatable, Sendable {
    public let lock: OrientationLock
    public let preferenceOnly: Bool

    public init(lock: OrientationLock, preferenceOnly: Bool = false) {
        self.lock = lock
        self.preferenceOnly = preferenceOnly
    }
}

/// Pure Foundation orientation policy service inspired by `expo-screen-orientation`.
/// Maps semantic locks to `UIInterfaceOrientationMask` on UIKit while acknowledging
/// resizable iPad/desktop windows treat locks as preferences rather than hard guarantees.
/// Zero React Native or uni-app UTS imports.
public final class MonokOrientationService: @unchecked Sendable {
    public static let shared = MonokOrientationService()

    private let lock = NSLock()
    private var currentLock: OrientationLock = .unlocked
    private let applyLock: @Sendable (OrientationLock) -> Bool

    public init(applyLock: (@Sendable (OrientationLock) -> Bool)? = nil) {
        if let custom = applyLock {
            self.applyLock = custom
        } else {
            self.applyLock = { orientation in
                #if canImport(UIKit) && !os(watchOS)
                _ = Self.interfaceMask(for: orientation)
                return false
                #else
                _ = orientation
                return true
                #endif
            }
        }
    }

    public static func parseLock(_ raw: String?) -> OrientationLock {
        guard let value = raw?.trimmingCharacters(in: .whitespacesAndNewlines).lowercased(),
              let parsed = OrientationLock(rawValue: value) else {
            return .unlocked
        }
        return parsed
    }

    #if canImport(UIKit) && !os(watchOS)
    public static func interfaceMask(for lock: OrientationLock) -> UIInterfaceOrientationMask {
        switch lock {
        case .unlocked, .all:
            return .all
        case .portrait:
            return .portrait
        case .portraitUpsideDown:
            return .portraitUpsideDown
        case .landscape:
            return .landscape
        case .landscapeLeft:
            return .landscapeLeft
        case .landscapeRight:
            return .landscapeRight
        }
    }
    #endif

    @discardableResult
    public func setLock(_ nextLock: OrientationLock) -> OrientationSnapshot {
        let preferenceOnly = applyLock(nextLock)
        lock.lock()
        currentLock = nextLock
        lock.unlock()
        return OrientationSnapshot(lock: nextLock, preferenceOnly: preferenceOnly)
    }

    @discardableResult
    public func unlock() -> OrientationSnapshot {
        return setLock(.unlocked)
    }

    public func snapshot() -> OrientationSnapshot {
        lock.lock()
        defer { lock.unlock() }
        return OrientationSnapshot(lock: currentLock, preferenceOnly: false)
    }
}
