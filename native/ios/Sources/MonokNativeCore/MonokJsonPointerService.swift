import Foundation

/// Pure Foundation RFC 6901 JSON Pointer token escaper/unescaper & prototype-pollution key guard.
/// Zero third-party SDK, RN, or UTS imports.
public final class MonokJsonPointerService: Sendable {
    public static let shared = MonokJsonPointerService()

    private static let forbiddenKeys: Set<String> = ["__proto__", "constructor", "prototype"]

    public init() {}

    public static func escapeToken(_ token: String) -> String {
        token.replacingOccurrences(of: "~", with: "~0").replacingOccurrences(of: "/", with: "~1")
    }

    public static func unescapeToken(_ token: String) -> String {
        token.replacingOccurrences(of: "~1", with: "/").replacingOccurrences(of: "~0", with: "~")
    }

    public static func isSafeKey(_ key: String) -> Bool {
        !forbiddenKeys.contains(key)
    }

    public static func parse(_ pointer: String) -> [String]? {
        if pointer.isEmpty { return [] }
        guard pointer.hasPrefix("/") else { return nil }
        let tokens = pointer.dropFirst().split(separator: "/", omittingEmptySubsequences: false).map {
            unescapeToken(String($0))
        }
        if tokens.contains(where: { !isSafeKey($0) }) { return nil }
        return tokens
    }
}
