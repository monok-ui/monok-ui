import Foundation

public struct MonokParsedMimeType: Equatable, Sendable {
    public let type: String
    public let subtype: String
    public let essence: String
    public let charset: String?
    public let isSafeInline: Bool

    public init(type: String, subtype: String, essence: String, charset: String?, isSafeInline: Bool) {
        self.type = type
        self.subtype = subtype
        self.essence = essence
        self.charset = charset
        self.isSafeInline = isSafeInline
    }
}

/// Pure Foundation RFC 9110 Section 8.3.1 Media Type parser & active-content inline guard (#41).
/// Zero third-party SDK, RN, or UTS imports.
public final class MonokMimeService: Sendable {
    public static let shared = MonokMimeService()

    private static let unsafeInline: Set<String> = [
        "text/html",
        "text/javascript",
        "text/xml",
        "application/javascript",
        "application/x-javascript",
        "application/xhtml+xml",
        "application/xml",
        "image/svg+xml",
    ]

    private static let tokenAllowed: Set<UInt8> = {
        var set = Set<UInt8>()
        for b in UInt8(ascii: "0")...UInt8(ascii: "9") { set.insert(b) }
        for b in UInt8(ascii: "a")...UInt8(ascii: "z") { set.insert(b) }
        for b in UInt8(ascii: "A")...UInt8(ascii: "Z") { set.insert(b) }
        for ch in "!#$&^_.+-".utf8 { set.insert(ch) }
        return set
    }()

    public init() {}

    private static func isValidToken(_ s: String) -> Bool {
        if s.isEmpty { return false }
        for b in s.utf8 {
            if !tokenAllowed.contains(b) { return false }
        }
        return true
    }

    public static func parse(_ raw: String) -> MonokParsedMimeType? {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return nil }
        let segments = trimmed.split(separator: ";", omittingEmptySubsequences: false)
        let essenceRaw = segments[0].trimmingCharacters(in: .whitespaces).lowercased()
        let parts = essenceRaw.split(separator: "/", omittingEmptySubsequences: false)
        guard parts.count == 2 else { return nil }
        let type = String(parts[0]).trimmingCharacters(in: .whitespaces)
        let subtype = String(parts[1]).trimmingCharacters(in: .whitespaces)
        guard isValidToken(type), isValidToken(subtype) else { return nil }

        var charset: String? = nil
        for seg in segments.dropFirst() {
            let item = seg.trimmingCharacters(in: .whitespaces)
            guard let eq = item.firstIndex(of: "=") else { continue }
            let key = item[..<eq].trimmingCharacters(in: .whitespaces).lowercased()
            var val = item[item.index(after: eq)...].trimmingCharacters(in: .whitespaces)
            if val.count >= 2, val.hasPrefix("\""), val.hasSuffix("\"") {
                val = String(val.dropFirst().dropLast()).trimmingCharacters(in: .whitespaces)
            }
            if key == "charset", !val.isEmpty {
                charset = val.lowercased()
            }
        }

        let essence = "\(type)/\(subtype)"
        return MonokParsedMimeType(
            type: type,
            subtype: subtype,
            essence: essence,
            charset: charset,
            isSafeInline: !unsafeInline.contains(essence)
        )
    }

    public static func isSafeInline(_ raw: String) -> Bool {
        return parse(raw)?.isSafeInline ?? false
    }
}
