import Foundation

/// Pure RFC 9110 §12.5.5 `Vary:` HTTP header parser, normalizer, and merger.
public enum MonokVaryService {
    private static func isValidToken(_ token: String) -> Bool {
        if token.isEmpty { return false }
        let allowed = Set("!#$%&'*+-.^_`|~0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz")
        return token.allSatisfy { allowed.contains($0) }
    }

    public static func parse(_ header: String?) -> [String]? {
        guard let header = header else { return nil }
        for scalar in header.unicodeScalars {
            if scalar.value < 0x20 || scalar.value == 0x7f { return nil }
        }
        let trimmed = header.trimmingCharacters(in: .whitespaces)
        if trimmed.isEmpty { return [] }

        var seen = Set<String>()
        var out: [String] = []
        var wildcard = false

        for rawPart in trimmed.split(separator: ",", omittingEmptySubsequences: false) {
            let token = rawPart.trimmingCharacters(in: .whitespaces)
            if token.isEmpty { continue }
            if token == "*" {
                wildcard = true
                continue
            }
            if !isValidToken(token) { return nil }
            let lower = token.lowercased()
            if !seen.contains(lower) {
                seen.insert(lower)
                out.append(lower)
            }
        }
        return wildcard ? ["*"] : out
    }

    public static func merge(_ first: String?, _ second: String?) -> String? {
        var seen = Set<String>()
        var out: [String] = []
        for entry in [first, second] {
            guard let h = entry, !h.isEmpty else { continue }
            guard let parsed = parse(h) else { return nil }
            if parsed == ["*"] { return "*" }
            for name in parsed where !seen.contains(name) {
                seen.insert(name)
                out.append(name)
            }
        }
        return out.joined(separator: ", ")
    }
}
