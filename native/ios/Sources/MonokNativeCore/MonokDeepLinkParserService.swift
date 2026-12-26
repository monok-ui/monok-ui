import Foundation

public struct ParsedDeepLink: Codable, Equatable, Sendable {
    public let isValid: Bool
    public let scheme: String
    public let host: String
    public let path: String
    public let query: [String: String]
    public let rejectionReason: String?
}

/// Pure Foundation safe deep-link URI parser & route validator (zero third-party SDKs,
/// zero React Native or uni-app UTS imports).
public final class MonokDeepLinkParserService: Sendable {
    public static let shared = MonokDeepLinkParserService()

    public init() {}

    public static func parse(
        rawUrl: String,
        allowedSchemes: [String] = ["monok", "https"]
    ) -> ParsedDeepLink {
        let trimmed = rawUrl.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.isEmpty || trimmed.count > 2048 {
            return ParsedDeepLink(isValid: false, scheme: "", host: "", path: "", query: [:], rejectionReason: "invalid_length")
        }
        if trimmed.unicodeScalars.contains(where: { $0.value < 0x20 || $0.value == 0x7f }) {
            return ParsedDeepLink(isValid: false, scheme: "", host: "", path: "", query: [:], rejectionReason: "control_char")
        }
        guard let components = URLComponents(string: trimmed),
              let rawScheme = components.scheme?.lowercased(), !rawScheme.isEmpty else {
            return ParsedDeepLink(isValid: false, scheme: "", host: "", path: "", query: [:], rejectionReason: "invalid_url")
        }
        if components.user != nil || components.password != nil {
            return ParsedDeepLink(isValid: false, scheme: rawScheme, host: "", path: "", query: [:], rejectionReason: "credentials_blocked")
        }
        let allowed = Set(allowedSchemes.map { $0.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() })
        guard allowed.contains(rawScheme) else {
            return ParsedDeepLink(isValid: false, scheme: rawScheme, host: "", path: "", query: [:], rejectionReason: "blocked_scheme")
        }
        let path = components.path
        if path.split(separator: "/").contains("..") {
            return ParsedDeepLink(isValid: false, scheme: rawScheme, host: components.host ?? "", path: path, query: [:], rejectionReason: "path_traversal")
        }
        var query: [String: String] = [:]
        for item in components.queryItems ?? [] {
            query[item.name] = item.value ?? ""
        }
        return ParsedDeepLink(
            isValid: true,
            scheme: rawScheme,
            host: (components.host ?? "").lowercased(),
            path: path.isEmpty ? "/" : path,
            query: query,
            rejectionReason: nil
        )
    }
}
