import Foundation

/// Pure Foundation RFC 9110 safe HTTP header validator & Cache-Control directive parser.
/// Rejects CRLF injection (`\r`, `\n`, `\0`), invalid header-name tokens, and non-printable values.
/// Zero third-party SDK, RN, or UTS imports.
public final class MonokHttpHeaderService: Sendable {
    public static let shared = MonokHttpHeaderService()

    public init() {}

    /// RFC 9110 Section 5.6.2 token character check (`tchar`).
    private static let tokenAllowed: Set<UInt8> = {
        var set = Set<UInt8>()
        for b in UInt8(ascii: "0")...UInt8(ascii: "9") { set.insert(b) }
        for b in UInt8(ascii: "a")...UInt8(ascii: "z") { set.insert(b) }
        for b in UInt8(ascii: "A")...UInt8(ascii: "Z") { set.insert(b) }
        for ch in "!#$%&'*+-.^_`|~".utf8 { set.insert(ch) }
        return set
    }()

    public static func isValidHeaderName(_ name: String) -> Bool {
        if name.isEmpty { return false }
        for b in name.utf8 {
            if !tokenAllowed.contains(b) { return false }
        }
        return true
    }

    /// Rejects CR (`0x0D`), LF (`0x0A`), NUL (`0x00`), and control characters except HTAB (`0x09`).
    public static func isValidHeaderValue(_ value: String) -> Bool {
        for b in value.utf8 {
            if b == 0x0D || b == 0x0A || b == 0x00 { return false }
            if (b < 0x20 && b != 0x09) || b == 0x7F { return false }
        }
        return true
    }

    /// Parses `Cache-Control` `max-age` seconds when caching is permitted.
    /// Returns `nil` when `no-store` is present, header is invalid/unsafe, or `max-age` is absent.
    public static func parseCacheControlMaxAge(_ headerValue: String) -> Int? {
        guard isValidHeaderValue(headerValue) else { return nil }
        let parts = headerValue.split(separator: ",").map { $0.trimmingCharacters(in: .whitespaces).lowercased() }
        if parts.contains("no-store") { return nil }
        for part in parts {
            if part.hasPrefix("max-age=") {
                let raw = String(part.dropFirst("max-age=".count))
                guard !raw.isEmpty, raw.allSatisfy({ $0 >= "0" && $0 <= "9" }), let secs = Int(raw) else {
                    return nil
                }
                return secs
            }
        }
        return nil
    }
}
