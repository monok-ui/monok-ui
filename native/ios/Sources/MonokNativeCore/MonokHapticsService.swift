import Foundation

#if canImport(UIKit)
import UIKit
#endif

public enum MonokHapticStyle: String, Codable, CaseIterable, Sendable {
    case impactLight
    case impactMedium
    case selection
    case notificationSuccess
    case notificationWarning
    case notificationError
}

/// Shared pure-Swift haptic feedback service.
/// Zero React Native or uni-app UTS imports.
public final class MonokHapticsService: @unchecked Sendable {
    public static let shared = MonokHapticsService()

    public init() {}

    @discardableResult
    public func trigger(_ style: MonokHapticStyle) -> Bool {
        #if canImport(UIKit) && !os(tvOS) && !os(watchOS)
        let execute = {
            switch style {
            case .impactLight:
                let generator = UIImpactFeedbackGenerator(style: .light)
                generator.prepare()
                generator.impactOccurred()
            case .impactMedium:
                let generator = UIImpactFeedbackGenerator(style: .medium)
                generator.prepare()
                generator.impactOccurred()
            case .selection:
                let generator = UISelectionFeedbackGenerator()
                generator.prepare()
                generator.selectionChanged()
            case .notificationSuccess:
                let generator = UINotificationFeedbackGenerator()
                generator.prepare()
                generator.notificationOccurred(.success)
            case .notificationWarning:
                let generator = UINotificationFeedbackGenerator()
                generator.prepare()
                generator.notificationOccurred(.warning)
            case .notificationError:
                let generator = UINotificationFeedbackGenerator()
                generator.prepare()
                generator.notificationOccurred(.error)
            }
        }
        if Thread.isMainThread {
            execute()
        } else {
            DispatchQueue.main.async(execute: execute)
        }
        return true
        #else
        _ = style
        return false
        #endif
    }

    @discardableResult
    public func impactLight() -> Bool {
        trigger(.impactLight)
    }

    @discardableResult
    public func impactMedium() -> Bool {
        trigger(.impactMedium)
    }

    @discardableResult
    public func selection() -> Bool {
        trigger(.selection)
    }

    @discardableResult
    public func notificationSuccess() -> Bool {
        trigger(.notificationSuccess)
    }

    @discardableResult
    public func notificationWarning() -> Bool {
        trigger(.notificationWarning)
    }

    @discardableResult
    public func notificationError() -> Bool {
        trigger(.notificationError)
    }
}
