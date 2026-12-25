import Foundation

#if canImport(LocalAuthentication)
import LocalAuthentication
#endif

public enum BiometricType: String, Codable, Equatable, Sendable {
    case none
    case touchId = "touch_id"
    case faceId = "face_id"
    case opticId = "optic_id"
    case unknown
}

public enum BiometricOutcome: String, Codable, Equatable, Sendable {
    case authenticated
    case userCancel = "user_cancel"
    case userFallback = "user_fallback"
    case lockout
    case lockoutPermanent = "lockout_permanent"
    case notEnrolled = "not_enrolled"
    case noHardware = "no_hardware"
    case passcodeNotSet = "passcode_not_set"
    case invalidRequest = "invalid_request"
    case unavailable
}

public struct BiometricAvailability: Codable, Equatable, Sendable {
    public let hasHardware: Bool
    public let isEnrolled: Bool
    public let biometricType: BiometricType
    public let reasonIfUnavailable: BiometricOutcome?

    public init(
        hasHardware: Bool,
        isEnrolled: Bool,
        biometricType: BiometricType,
        reasonIfUnavailable: BiometricOutcome? = nil
    ) {
        self.hasHardware = hasHardware
        self.isEnrolled = isEnrolled
        self.biometricType = biometricType
        self.reasonIfUnavailable = reasonIfUnavailable
    }

    public var isReady: Bool {
        return hasHardware && isEnrolled && reasonIfUnavailable == nil
    }
}

public struct BiometricAuthRequest: Codable, Equatable, Sendable {
    public let presentationId: String
    public let reason: String
    public let fallbackLabel: String?
    public let cancelLabel: String?
    public let allowDeviceFallback: Bool

    public init(
        presentationId: String = "biometric",
        reason: String,
        fallbackLabel: String? = nil,
        cancelLabel: String? = nil,
        allowDeviceFallback: Bool = true
    ) {
        self.presentationId = presentationId
        self.reason = reason
        self.fallbackLabel = fallbackLabel
        self.cancelLabel = cancelLabel
        self.allowDeviceFallback = allowDeviceFallback
    }

    public var isValid: Bool {
        return !reason.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }
}

public struct BiometricAuthResult: Codable, Equatable, Sendable {
    public let presentationId: String
    public let success: Bool
    public let outcome: BiometricOutcome
    public let shouldRetry: Bool

    public init(
        presentationId: String,
        success: Bool,
        outcome: BiometricOutcome
    ) {
        self.presentationId = presentationId
        self.success = success
        self.outcome = outcome
        // Never trap users in infinite retry loops on lockout, cancellation, or missing enrollment.
        self.shouldRetry = false
    }
}

/// Pure Foundation & LocalAuthentication biometric service inspired by `expo-local-authentication`.
/// Normalizes `LAError` codes cleanly across platforms and cascades hardware/enrollment checks.
/// Zero React Native or uni-app UTS imports.
public final class MonokBiometricService: @unchecked Sendable {
    public static let shared = MonokBiometricService()

    public init() {}

    /// Pure deterministic mapper from Apple `LAError.Code` raw integer values to `BiometricOutcome`.
    public static func mapLAErrorCode(_ rawCode: Int) -> BiometricOutcome {
        switch rawCode {
        case -2, -4, -900: // userCancel, systemCancel, appCancel
            return .userCancel
        case -3: // userFallback
            return .userFallback
        case -5: // passcodeNotSet
            return .passcodeNotSet
        case -6: // biometryNotAvailable
            return .noHardware
        case -7: // biometryNotEnrolled
            return .notEnrolled
        case -8: // biometryLockout
            return .lockout
        default:
            return .unavailable
        }
    }

    public static func validateRequest(_ request: BiometricAuthRequest) -> BiometricAuthResult? {
        guard request.isValid else {
            return BiometricAuthResult(
                presentationId: request.presentationId,
                success: false,
                outcome: .invalidRequest
            )
        }
        return nil
    }

    public func checkAvailability(allowDeviceFallback: Bool = true) -> BiometricAvailability {
        #if canImport(LocalAuthentication)
        let context = LAContext()
        let policy: LAPolicy = allowDeviceFallback
            ? .deviceOwnerAuthentication
            : .deviceOwnerAuthenticationWithBiometrics
        var error: NSError?
        let canEval = context.canEvaluatePolicy(policy, error: &error)
        let mappedType: BiometricType
        switch context.biometryType {
        case .touchID:
            mappedType = .touchId
        case .faceID:
            mappedType = .faceId
        case .opticID:
            mappedType = .opticId
        default:
            mappedType = .none
        }
        if canEval {
            return BiometricAvailability(
                hasHardware: mappedType != .none || allowDeviceFallback,
                isEnrolled: true,
                biometricType: mappedType,
                reasonIfUnavailable: nil
            )
        }
        let outcome = error.map { Self.mapLAErrorCode($0.code) } ?? .unavailable
        let hasHw = outcome != .noHardware && mappedType != .none
        return BiometricAvailability(
            hasHardware: hasHw,
            isEnrolled: hasHw && outcome != .notEnrolled,
            biometricType: mappedType,
            reasonIfUnavailable: outcome
        )
        #else
        return BiometricAvailability(
            hasHardware: false,
            isEnrolled: false,
            biometricType: .none,
            reasonIfUnavailable: .noHardware
        )
        #endif
    }

    public func authenticate(
        request: BiometricAuthRequest,
        completion: @escaping @Sendable (BiometricAuthResult) -> Void
    ) {
        if let invalid = Self.validateRequest(request) {
            completion(invalid)
            return
        }

        #if canImport(LocalAuthentication)
        let context = LAContext()
        if let fallbackLabel = request.fallbackLabel {
            context.localizedFallbackTitle = fallbackLabel
        }
        if let cancelLabel = request.cancelLabel {
            context.localizedCancelTitle = cancelLabel
        }
        let policy: LAPolicy = request.allowDeviceFallback
            ? .deviceOwnerAuthentication
            : .deviceOwnerAuthenticationWithBiometrics
        var error: NSError?
        guard context.canEvaluatePolicy(policy, error: &error) else {
            let outcome = error.map { Self.mapLAErrorCode($0.code) } ?? .unavailable
            completion(BiometricAuthResult(
                presentationId: request.presentationId,
                success: false,
                outcome: outcome
            ))
            return
        }
        context.evaluatePolicy(policy, localizedReason: request.reason) { success, evalError in
            if success {
                completion(BiometricAuthResult(
                    presentationId: request.presentationId,
                    success: true,
                    outcome: .authenticated
                ))
            } else {
                let code = (evalError as NSError?)?.code ?? -1
                completion(BiometricAuthResult(
                    presentationId: request.presentationId,
                    success: false,
                    outcome: Self.mapLAErrorCode(code)
                ))
            }
        }
        #else
        completion(BiometricAuthResult(
            presentationId: request.presentationId,
            success: false,
            outcome: .unavailable
        ))
        #endif
    }
}
