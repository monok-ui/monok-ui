import Foundation

public enum MonokPermissionCapability: String, Codable, Equatable, Sendable {
    case camera
    case photos
    case microphone
    case location
    case notifications
    case contacts
}

public enum MonokPermissionState: String, Codable, Equatable, Sendable {
    case granted
    case denied
    case notDetermined = "not_determined"
    case restricted
    case limited
    case unavailable
}

public struct PermissionStatusSnapshot: Codable, Equatable, Sendable {
    public let capability: MonokPermissionCapability
    public let state: MonokPermissionState
    public let canRequestPrompt: Bool
    public let shouldOpenSettings: Bool

    public init(capability: MonokPermissionCapability, state: MonokPermissionState) {
        self.capability = capability
        self.state = state
        self.canRequestPrompt = (state == .notDetermined)
        self.shouldOpenSettings = (state == .denied || state == .restricted)
    }
}

/// Pure Foundation read-only permission status normalizer (zero prompting, zero third-party SDKs,
/// zero React Native or uni-app UTS imports).
public final class MonokPermissionStatusService: Sendable {
    public static let shared = MonokPermissionStatusService()

    public init() {}

    public static func parseCapability(_ raw: String) -> MonokPermissionCapability? {
        let normalized = raw.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        return MonokPermissionCapability(rawValue: normalized)
    }

    public static func normalize(
        capability: MonokPermissionCapability,
        rawCode: Int
    ) -> PermissionStatusSnapshot {
        // Canonical mapping matching iOS authorization enums (0=notDetermined, 1=restricted, 2=denied, 3=authorized, 4=limited)
        let state: MonokPermissionState
        switch rawCode {
        case 0: state = .notDetermined
        case 1: state = .restricted
        case 2: state = .denied
        case 3: state = .granted
        case 4: state = .limited
        default: state = .unavailable
        }
        return PermissionStatusSnapshot(capability: capability, state: state)
    }

    public func status(for capability: MonokPermissionCapability) -> PermissionStatusSnapshot {
        // Read-only safe default when host app does not link optional framework-specific probes
        return PermissionStatusSnapshot(capability: capability, state: .unavailable)
    }
}
