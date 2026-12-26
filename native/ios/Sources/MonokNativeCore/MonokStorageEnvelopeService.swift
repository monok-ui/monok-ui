import Foundation

public struct StorageEnvelopeCheck: Codable, Equatable, Sendable {
    public let isValid: Bool
    public let key: String
    public let byteLength: Int
    public let isExpired: Bool
    public let rejectionReason: String?
}

/// Pure Foundation storage key, payload-size & TTL envelope validator (zero MMKV/Keychain SDKs,
/// zero React Native or uni-app UTS imports).
public final class MonokStorageEnvelopeService: Sendable {
    public static let shared = MonokStorageEnvelopeService()
    public static let defaultMaxUtf8Bytes = 65_536

    public init() {}

    public static func isValidKey(_ key: String) -> Bool {
        if key.isEmpty || key.count > 64 { return false }
        for scalar in key.unicodeScalars {
            let v = scalar.value
            let ok =
                (v >= 0x30 && v <= 0x39) || // 0-9
                (v >= 0x41 && v <= 0x5a) || // A-Z
                (v >= 0x61 && v <= 0x7a) || // a-z
                v == 0x2e || v == 0x5f || v == 0x3a || v == 0x2d // . _ : -
            if !ok { return false }
        }
        return true
    }

    public static func validate(
        key: String,
        payload: String,
        expiresAtEpochMs: Double? = nil,
        nowEpochMs: Double = Date().timeIntervalSince1970 * 1000.0,
        maxUtf8Bytes: Int = defaultMaxUtf8Bytes
    ) -> StorageEnvelopeCheck {
        let byteLength = payload.utf8.count
        guard isValidKey(key) else {
            return StorageEnvelopeCheck(isValid: false, key: key, byteLength: byteLength, isExpired: false, rejectionReason: "invalid_key")
        }
        let safeMax = max(1, maxUtf8Bytes)
        guard byteLength <= safeMax else {
            return StorageEnvelopeCheck(isValid: false, key: key, byteLength: byteLength, isExpired: false, rejectionReason: "payload_too_large")
        }
        if let exp = expiresAtEpochMs {
            if !exp.isFinite || !nowEpochMs.isFinite || exp <= 0 {
                return StorageEnvelopeCheck(isValid: false, key: key, byteLength: byteLength, isExpired: false, rejectionReason: "invalid_expiration")
            }
            let expired = nowEpochMs >= exp
            return StorageEnvelopeCheck(isValid: !expired, key: key, byteLength: byteLength, isExpired: expired, rejectionReason: expired ? "expired" : nil)
        }
        return StorageEnvelopeCheck(isValid: true, key: key, byteLength: byteLength, isExpired: false, rejectionReason: nil)
    }
}
