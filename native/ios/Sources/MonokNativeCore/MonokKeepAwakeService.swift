import Foundation

#if canImport(UIKit)
import UIKit
#endif

public struct KeepAwakeSnapshot: Codable, Equatable, Sendable {
    public let isActive: Bool
    public let activeTags: [String]

    public init(isActive: Bool, activeTags: [String]) {
        self.isActive = isActive
        self.activeTags = activeTags
    }
}

/// Pure Foundation ref-counted tag lease manager for screen wake locks.
/// Prevents an unmounting screen from disabling `isIdleTimerDisabled` while another screen
/// still holds an active lease. Zero React Native or uni-app UTS imports.
public final class MonokKeepAwakeService: @unchecked Sendable {
    public static let shared = MonokKeepAwakeService()

    private let lock = NSLock()
    private var tags: Set<String> = []
    private let applySystemState: @Sendable (Bool) -> Void

    public init(applySystemState: (@Sendable (Bool) -> Void)? = nil) {
        if let custom = applySystemState {
            self.applySystemState = custom
        } else {
            self.applySystemState = { keepAwake in
                #if canImport(UIKit) && !os(watchOS)
                let update = {
                    UIApplication.shared.isIdleTimerDisabled = keepAwake
                }
                if Thread.isMainThread {
                    update()
                } else {
                    DispatchQueue.main.async(execute: update)
                }
                #else
                _ = keepAwake
                #endif
            }
        }
    }

    public static func normalizeTag(_ raw: String?) -> String {
        let trimmed = (raw ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? "default" : trimmed
    }

    @discardableResult
    public func activate(tag: String? = nil) -> KeepAwakeSnapshot {
        let key = Self.normalizeTag(tag)
        let (shouldNotify, snapshot): (Bool, KeepAwakeSnapshot) = {
            lock.lock()
            defer { lock.unlock() }
            let wasActive = !tags.isEmpty
            tags.insert(key)
            let nowActive = !tags.isEmpty
            return (wasActive != nowActive, KeepAwakeSnapshot(isActive: nowActive, activeTags: tags.sorted()))
        }()
        if shouldNotify {
            applySystemState(snapshot.isActive)
        }
        return snapshot
    }

    @discardableResult
    public func deactivate(tag: String? = nil) -> KeepAwakeSnapshot {
        let key = Self.normalizeTag(tag)
        let (shouldNotify, snapshot): (Bool, KeepAwakeSnapshot) = {
            lock.lock()
            defer { lock.unlock() }
            let wasActive = !tags.isEmpty
            tags.remove(key)
            let nowActive = !tags.isEmpty
            return (wasActive != nowActive, KeepAwakeSnapshot(isActive: nowActive, activeTags: tags.sorted()))
        }()
        if shouldNotify {
            applySystemState(snapshot.isActive)
        }
        return snapshot
    }

    @discardableResult
    public func releaseAll() -> KeepAwakeSnapshot {
        let (shouldNotify, snapshot): (Bool, KeepAwakeSnapshot) = {
            lock.lock()
            defer { lock.unlock() }
            let wasActive = !tags.isEmpty
            tags.removeAll()
            return (wasActive, KeepAwakeSnapshot(isActive: false, activeTags: []))
        }()
        if shouldNotify {
            applySystemState(false)
        }
        return snapshot
    }

    public func isActive(tag: String? = nil) -> Bool {
        lock.lock()
        defer { lock.unlock() }
        if let raw = tag {
            return tags.contains(Self.normalizeTag(raw))
        }
        return !tags.isEmpty
    }

    public func snapshot() -> KeepAwakeSnapshot {
        lock.lock()
        defer { lock.unlock() }
        return KeepAwakeSnapshot(isActive: !tags.isEmpty, activeTags: tags.sorted())
    }
}
