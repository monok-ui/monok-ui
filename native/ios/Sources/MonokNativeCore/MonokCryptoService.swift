import Foundation
import CryptoKit
import Security

/// Pure Foundation + CryptoKit cryptographic digest and CSPRNG helper inspired by `expo-crypto`.
/// Zero third-party SDK, React Native, or uni-app UTS imports.
public final class MonokCryptoService: Sendable {
    public static let shared = MonokCryptoService()

    public init() {}

    /// Computes lowercase hex SHA-256 digest of a UTF-8 string.
    public static func sha256Hex(_ input: String) -> String {
        let digest = SHA256.hash(data: Data(input.utf8))
        return digest.map { String(format: "%02x", $0) }.joined()
    }

    /// Generates a lowercase RFC 4122 v4 UUID string.
    public static func randomUuid() -> String {
        return UUID().uuidString.lowercased()
    }

    /// Generates `count` (clamped `1..256`) CSPRNG bytes as lowercase hex.
    public static func randomHexBytes(count: Int) -> String {
        let safeCount = min(256, max(1, count))
        var bytes = [UInt8](repeating: 0, count: safeCount)
        let status = SecRandomCopyBytes(kSecRandomDefault, safeCount, &bytes)
        if status == errSecSuccess {
            return bytes.map { String(format: "%02x", $0) }.joined()
        }
        // Fallback only if OS entropy call reports unexpected status.
        var generator = SystemRandomNumberGenerator()
        for idx in 0..<safeCount {
            bytes[idx] = UInt8.random(in: 0...255, using: &generator)
        }
        return bytes.map { String(format: "%02x", $0) }.joined()
    }
}
