import Foundation

#if canImport(UIKit)
import UIKit
#endif

public enum BatteryChargeState: String, Codable, Equatable, Sendable {
    case unknown
    case unplugged
    case charging
    case full
}

public struct BatterySnapshot: Codable, Equatable, Sendable {
    public let levelPercent: Int?
    public let state: BatteryChargeState
    public let isCharging: Bool
    public let isLowBattery: Bool

    public init(levelPercent: Int?, state: BatteryChargeState) {
        self.levelPercent = levelPercent
        self.state = state
        self.isCharging = state == .charging || state == .full
        if let level = levelPercent {
            self.isLowBattery = !self.isCharging && level <= 20
        } else {
            self.isLowBattery = false
        }
    }
}

/// Pure Foundation battery level/state classifier inspired by `expo-battery`.
/// Enables `UIDevice.current.isBatteryMonitoringEnabled` before reading on iOS.
/// Zero third-party SDK, React Native, or uni-app UTS imports.
public final class MonokBatteryService: Sendable {
    public static let shared = MonokBatteryService()

    public init() {}

    /// Converts normalized `0.0..1.0` battery level (`< 0` or non-finite = unknown) to `0..100`.
    public static func normalizeFraction(_ raw: Double) -> Int? {
        guard raw.isFinite, raw >= 0.0 else { return nil }
        let clamped = min(1.0, max(0.0, raw))
        return Int((clamped * 100.0).rounded())
    }

    public static func classify(levelFraction: Double, state: BatteryChargeState) -> BatterySnapshot {
        return BatterySnapshot(levelPercent: normalizeFraction(levelFraction), state: state)
    }

    public func currentSnapshot() -> BatterySnapshot {
        #if canImport(UIKit) && !os(watchOS)
        let device = UIDevice.current
        let prev = device.isBatteryMonitoringEnabled
        if !prev { device.isBatteryMonitoringEnabled = true }
        let level = Double(device.batteryLevel)
        let mapped: BatteryChargeState
        switch device.batteryState {
        case .unplugged: mapped = .unplugged
        case .charging: mapped = .charging
        case .full: mapped = .full
        case .unknown: mapped = .unknown
        @unknown default: mapped = .unknown
        }
        return Self.classify(levelFraction: level, state: mapped)
        #else
        return BatterySnapshot(levelPercent: nil, state: .unknown)
        #endif
    }
}
