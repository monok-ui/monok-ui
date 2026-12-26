import Foundation

#if canImport(UIKit)
import UIKit
#endif

public struct AccessibilityPreferencesSnapshot: Codable, Equatable, Sendable {
    public let screenReaderEnabled: Bool
    public let reduceMotionEnabled: Bool
    public let boldTextEnabled: Bool
    public let fontScale: Double
    public let prefersLargeText: Bool

    public init(
        screenReaderEnabled: Bool,
        reduceMotionEnabled: Bool,
        boldTextEnabled: Bool,
        fontScale: Double
    ) {
        let safeScale = fontScale.isFinite && fontScale > 0 ? fontScale : 1.0
        self.screenReaderEnabled = screenReaderEnabled
        self.reduceMotionEnabled = reduceMotionEnabled
        self.boldTextEnabled = boldTextEnabled
        self.fontScale = safeScale
        self.prefersLargeText = safeScale >= 1.3
    }
}

/// Pure Foundation OS accessibility preferences service mirroring Android `AccessibilityManager` + `fontScale`.
/// Zero third-party SDK, React Native, or uni-app UTS imports.
public final class MonokAccessibilityService: Sendable {
    public static let shared = MonokAccessibilityService()

    public init() {}

    public static func classify(
        screenReader: Bool,
        reduceMotion: Bool,
        boldText: Bool,
        fontScale: Double
    ) -> AccessibilityPreferencesSnapshot {
        return AccessibilityPreferencesSnapshot(
            screenReaderEnabled: screenReader,
            reduceMotionEnabled: reduceMotion,
            boldTextEnabled: boldText,
            fontScale: fontScale
        )
    }

    public func currentSnapshot() -> AccessibilityPreferencesSnapshot {
        #if canImport(UIKit) && !os(watchOS)
        let scale = Double(UIFontMetrics.default.scaledValue(for: 100.0) / 100.0)
        return Self.classify(
            screenReader: UIAccessibility.isVoiceOverRunning,
            reduceMotion: UIAccessibility.isReduceMotionEnabled,
            boldText: UIAccessibility.isBoldTextEnabled,
            fontScale: scale
        )
        #else
        return Self.classify(screenReader: false, reduceMotion: false, boldText: false, fontScale: 1.0)
        #endif
    }
}
