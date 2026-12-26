import Foundation

/// Pure Foundation RFC 4648 Section 5 Base64URL UTF-8 encoder/decoder (unpadded, `-` / `_`).
/// Zero third-party SDK, RN, or UTS imports.
public final class MonokBase64UrlService: Sendable {
    public static let shared = MonokBase64UrlService()

    public init() {}

    public static func encodeUtf8(_ raw: String) -> String {
        let data = Data(raw.utf8)
        return data.base64EncodedString()
            .replacingOccurrences(of: "+", with: "-")
            .replacingOccurrences(of: "/", with: "_")
            .replacingOccurrences(of: "=", with: "")
    }

    public static func decodeUtf8(_ encoded: String) -> String? {
        var b64 = encoded
            .replacingOccurrences(of: "-", with: "+")
            .replacingOccurrences(of: "_", with: "/")
        let rem = b64.count % 4
        if rem == 1 { return nil }
        if rem > 0 { b64 += String(repeating: "=", count: 4 - rem) }
        guard let data = Data(base64Encoded: b64) else { return nil }
        return String(data: data, encoding: .utf8)
    }
}
