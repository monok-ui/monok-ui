import Foundation

public enum DeviceThermalLevel: String, Codable, Equatable, Sendable {
    case nominal
    case fair
    case serious
    case critical
}

public struct DevicePowerThermalSnapshot: Codable, Equatable, Sendable {
    public let isLowPowerMode: Bool
    public let thermalLevel: DeviceThermalLevel

    public init(isLowPowerMode: Bool, thermalLevel: DeviceThermalLevel) {
        self.isLowPowerMode = isLowPowerMode
        self.thermalLevel = thermalLevel
    }

    public var shouldThrottleMotion: Bool {
        return isLowPowerMode || thermalLevel == .serious || thermalLevel == .critical
    }

    public var shouldDisableOpticalBlur: Bool {
        return isLowPowerMode || thermalLevel == .serious || thermalLevel == .critical
    }
}

/// Pure Foundation power & thermal state telemetry powering Monok's graded visual fallback.
/// Zero React Native or uni-app UTS imports.
public final class MonokDeviceStateService: @unchecked Sendable {
    public static let shared = MonokDeviceStateService()

    public init() {}

    public static func classify(
        isLowPowerMode: Bool,
        thermalLevel: DeviceThermalLevel
    ) -> DevicePowerThermalSnapshot {
        return DevicePowerThermalSnapshot(
            isLowPowerMode: isLowPowerMode,
            thermalLevel: thermalLevel
        )
    }

    public func currentSnapshot() -> DevicePowerThermalSnapshot {
        let info = ProcessInfo.processInfo
        let level: DeviceThermalLevel
        switch info.thermalState {
        case .nominal:
            level = .nominal
        case .fair:
            level = .fair
        case .serious:
            level = .serious
        case .critical:
            level = .critical
        @unknown default:
            level = .fair
        }
        return Self.classify(isLowPowerMode: info.isLowPowerModeEnabled, thermalLevel: level)
    }
}
