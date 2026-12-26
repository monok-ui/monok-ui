import Foundation

#if canImport(UIKit)
import UIKit
#endif

public enum DeviceFormFactor: String, Codable, Equatable, Sendable {
    case phone
    case tablet
    case desktop
    case tv
    case unknown
}

public struct DeviceInfoSnapshot: Codable, Equatable, Sendable {
    public let brand: String
    public let model: String
    public let osName: String
    public let osVersion: String
    public let isEmulator: Bool
    public let formFactor: DeviceFormFactor

    public init(
        brand: String,
        model: String,
        osName: String,
        osVersion: String,
        isEmulator: Bool,
        formFactor: DeviceFormFactor
    ) {
        self.brand = brand
        self.model = model
        self.osName = osName
        self.osVersion = osVersion
        self.isEmulator = isEmulator
        self.formFactor = formFactor
    }
}

/// Pure Foundation device-info & form-factor classifier inspired by `expo-device`.
/// Zero third-party SDK, React Native, or uni-app UTS imports.
public final class MonokDeviceInfoService: Sendable {
    public static let shared = MonokDeviceInfoService()

    public init() {}

    public static func classifyFormFactor(idiomName: String) -> DeviceFormFactor {
        switch idiomName.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() {
        case "phone": return .phone
        case "pad", "tablet": return .tablet
        case "mac", "desktop": return .desktop
        case "tv": return .tv
        default: return .unknown
        }
    }

    public static func detectSimulatorFlag() -> Bool {
        #if targetEnvironment(simulator)
        return true
        #else
        return false
        #endif
    }

    public func currentSnapshot() -> DeviceInfoSnapshot {
        let isSim = Self.detectSimulatorFlag()
        #if canImport(UIKit) && !os(watchOS)
        let osVer = ProcessInfo.processInfo.operatingSystemVersion
        let verStr = "\(osVer.majorVersion).\(osVer.minorVersion).\(osVer.patchVersion)"
        return DeviceInfoSnapshot(
            brand: "Apple",
            model: "iOSDevice",
            osName: "iOS",
            osVersion: verStr,
            isEmulator: isSim,
            formFactor: .phone
        )
        #else
        let osVer = ProcessInfo.processInfo.operatingSystemVersion
        return DeviceInfoSnapshot(
            brand: "Apple",
            model: "Mac",
            osName: "macOS",
            osVersion: "\(osVer.majorVersion).\(osVer.minorVersion).\(osVer.patchVersion)",
            isEmulator: isSim,
            formFactor: .desktop
        )
        #endif
    }
}
