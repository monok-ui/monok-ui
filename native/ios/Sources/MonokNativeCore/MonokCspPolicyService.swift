import Foundation

/// Pure Foundation W3C CSP Level 3 directive parser & strict-safety auditor (#44).
/// Zero third-party SDK, RN, or UTS imports.
public final class MonokCspPolicyService: Sendable {
    public static let shared = MonokCspPolicyService()

    public init() {}

    private static func isValidDirectiveName(_ s: String) -> Bool {
        if s.isEmpty { return false }
        return s.utf8.allSatisfy { b in
            (b >= UInt8(ascii: "a") && b <= UInt8(ascii: "z"))
                || (b >= UInt8(ascii: "0") && b <= UInt8(ascii: "9"))
                || b == UInt8(ascii: "-")
        }
    }

    private static func hasControlChars(_ s: String) -> Bool {
        return s.utf8.contains { $0 == 0x0d || $0 == 0x0a || $0 == 0x00 || $0 == 0x7f }
    }

    public static func auditFindings(_ header: String) -> [String] {
        guard !hasControlChars(header) else { return ["missing-default-src"] }
        var seen = Set<String>()
        var map: [String: [String]] = [:]
        var findings: [String] = []

        for rawPart in header.split(separator: ";") {
            let trimmed = rawPart.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !trimmed.isEmpty else { continue }
            let tokens = trimmed.split(whereSeparator: { $0 == " " || $0 == "\t" })
            guard let first = tokens.first else { continue }
            let name = first.lowercased()
            guard isValidDirectiveName(name) else { continue }
            if seen.contains(name) {
                findings.append("duplicate-directive")
                continue
            }
            seen.insert(name)
            map[name] = tokens.dropFirst().map { $0.lowercased() }
        }

        if map["default-src"] == nil {
            findings.append("missing-default-src")
        }
        if let scriptValues = map["script-src"] ?? map["default-src"] {
            if scriptValues.contains("'unsafe-inline'") { findings.append("unsafe-inline-script") }
            if scriptValues.contains("'unsafe-eval'") { findings.append("unsafe-eval-script") }
            if scriptValues.contains("*") { findings.append("wildcard-script") }
            if scriptValues.contains("data:") { findings.append("data-script") }
        }
        return findings
    }

    public static func isStrictSafe(_ header: String) -> Bool {
        return auditFindings(header).isEmpty
    }
}
