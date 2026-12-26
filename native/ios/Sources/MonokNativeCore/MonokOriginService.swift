import Foundation

public struct MonokSafeOrigin: Equatable, Sendable {
    public let scheme: String
    public let host: String
    public let port: Int?
    public let canonical: String

    public init(scheme: String, host: String, port: Int?, canonical: String) {
        self.scheme = scheme
        self.host = host
        self.port = port
        self.canonical = canonical
    }
}

/// Pure Foundation W3C/WHATWG `Origin` triple parser & exact allowlist matcher (#43).
/// Rejects credentials, paths, queries, fragments, opaque `null`, and prefix-spoofing hosts.
public final class MonokOriginService: Sendable {
    public static let shared = MonokOriginService()

    public init() {}

    private static func isValidHost(_ host: String) -> Bool {
        if host.isEmpty { return false }
        if host.hasPrefix("[") && host.hasSuffix("]") {
            let inner = host.dropFirst().dropLast()
            guard !inner.isEmpty else { return false }
            return inner.utf8.allSatisfy { b in
                (b >= UInt8(ascii: "0") && b <= UInt8(ascii: "9"))
                    || (b >= UInt8(ascii: "a") && b <= UInt8(ascii: "f"))
                    || b == UInt8(ascii: ":")
            }
        }
        if host.hasPrefix(".") || host.hasSuffix(".") || host.contains("..") { return false }
        let labels = host.split(separator: ".", omittingEmptySubsequences: false)
        for label in labels {
            if label.isEmpty { return false }
            for b in label.utf8 {
                let ok = (b >= UInt8(ascii: "0") && b <= UInt8(ascii: "9"))
                    || (b >= UInt8(ascii: "a") && b <= UInt8(ascii: "z"))
                    || b == UInt8(ascii: "-")
                if !ok { return false }
            }
        }
        return true
    }

    public static func parse(_ raw: String) -> MonokSafeOrigin? {
        let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty, trimmed.lowercased() != "null" else { return nil }
        guard let schemeRange = trimmed.range(of: "://") else { return nil }
        let scheme = trimmed[..<schemeRange.lowerBound].lowercased()
        guard scheme == "http" || scheme == "https" else { return nil }

        let authority = String(trimmed[schemeRange.upperBound...])
        if authority.isEmpty || authority.contains("/") || authority.contains("?")
            || authority.contains("#") || authority.contains("@") {
            return nil
        }

        let host: String
        var port: Int? = nil
        if authority.hasPrefix("[") {
            guard let closeIdx = authority.firstIndex(of: "]") else { return nil }
            host = authority[...closeIdx].lowercased()
            let rest = authority[authority.index(after: closeIdx)...]
            if !rest.isEmpty {
                guard rest.hasPrefix(":"), let p = Int(rest.dropFirst()), p >= 1, p <= 65535 else { return nil }
                port = p
            }
        } else if let colonIdx = authority.firstIndex(of: ":") {
            let afterColon = authority[authority.index(after: colonIdx)...]
            if afterColon.contains(":") { return nil }
            guard afterColon.allSatisfy({ $0 >= "0" && $0 <= "9" }),
                  let p = Int(afterColon), p >= 1, p <= 65535 else { return nil }
            host = authority[..<colonIdx].lowercased()
            port = p
        } else {
            host = authority.lowercased()
        }

        guard isValidHost(host) else { return nil }
        if let p = port, (scheme == "http" && p == 80) || (scheme == "https" && p == 443) {
            port = nil
        }
        let canonical = port.map { "\(scheme)://\(host):\($0)" } ?? "\(scheme)://\(host)"
        return MonokSafeOrigin(scheme: scheme, host: host, port: port, canonical: canonical)
    }

    public static func isAllowed(_ candidate: String, allowlist: [String]) -> Bool {
        guard let parsed = parse(candidate) else { return false }
        return allowlist.contains { entry in
            parse(entry)?.canonical == parsed.canonical
        }
    }
}
