import Foundation

public struct MonokAcceptLanguageRange: Equatable, Sendable {
    public let tag: String
    public let quality: Double

    public init(tag: String, quality: Double) {
        self.tag = tag
        self.quality = quality
    }
}

/// Pure Foundation RFC 9110 Section 12.5.4 `Accept-Language` parser & negotiator (#42).
/// Zero third-party SDK, RN, or UTS imports.
public final class MonokAcceptLanguageService: Sendable {
    public static let shared = MonokAcceptLanguageService()

    public init() {}

    private static func isValidTag(_ tag: String) -> Bool {
        if tag == "*" { return true }
        let parts = tag.split(separator: "-", omittingEmptySubsequences: false)
        guard !parts.isEmpty else { return false }
        for (idx, part) in parts.enumerated() {
            if part.isEmpty || part.count > 8 { return false }
            for b in part.utf8 {
                let isAlpha = (b >= UInt8(ascii: "a") && b <= UInt8(ascii: "z")) || (b >= UInt8(ascii: "A") && b <= UInt8(ascii: "Z"))
                let isDigit = b >= UInt8(ascii: "0") && b <= UInt8(ascii: "9")
                if idx == 0 ? !isAlpha : !(isAlpha || isDigit) { return false }
            }
        }
        return true
    }

    private static func parseQValue(_ raw: String) -> Double? {
        if raw.isEmpty { return nil }
        if raw == "0" || raw == "1" { return Double(raw) }
        if raw.hasPrefix("0.") {
            let frac = raw.dropFirst(2)
            if frac.count > 3 { return nil }
            guard frac.allSatisfy({ $0 >= "0" && $0 <= "9" }) else { return nil }
            return Double(raw)
        }
        if raw.hasPrefix("1.") {
            let frac = raw.dropFirst(2)
            if frac.count > 3 { return nil }
            guard frac.allSatisfy({ $0 == "0" }) else { return nil }
            return 1.0
        }
        return nil
    }

    public static func parse(_ header: String) -> [MonokAcceptLanguageRange] {
        let trimmed = header.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return [] }
        var items: [(MonokAcceptLanguageRange, Int)] = []
        for (idx, rawItem) in trimmed.split(separator: ",").enumerated() {
            let s = rawItem.trimmingCharacters(in: .whitespaces)
            guard !s.isEmpty else { continue }
            let parts = s.split(separator: ";", omittingEmptySubsequences: false)
            let tag = parts[0].trimmingCharacters(in: .whitespaces).lowercased()
            guard isValidTag(tag) else { continue }
            var quality = 1.0
            var valid = true
            for param in parts.dropFirst() {
                let p = param.trimmingCharacters(in: .whitespaces)
                if p.isEmpty { continue }
                guard let eq = p.firstIndex(of: "=") else { valid = false; break }
                let k = p[..<eq].trimmingCharacters(in: .whitespaces).lowercased()
                let v = p[p.index(after: eq)...].trimmingCharacters(in: .whitespaces)
                if k == "q" {
                    guard let parsedQ = parseQValue(String(v)) else { valid = false; break }
                    quality = parsedQ
                }
            }
            if valid {
                items.append((MonokAcceptLanguageRange(tag: tag, quality: quality), idx))
            }
        }
        items.sort { lhs, rhs in
            if lhs.0.quality != rhs.0.quality { return lhs.0.quality > rhs.0.quality }
            return lhs.1 < rhs.1
        }
        return items.map(\.0)
    }

    private static func matchScore(candidate: String, rangeTag: String) -> Int {
        if rangeTag == candidate { return 3 }
        if rangeTag == "*" { return 1 }
        if candidate.hasPrefix("\(rangeTag)-") || rangeTag.hasPrefix("\(candidate)-") { return 2 }
        return 0
    }

    public static func negotiate(header: String, supported: [String], fallback: String? = nil) -> String? {
        guard !supported.isEmpty else { return fallback }
        let ranges = parse(header)
        guard !ranges.isEmpty else { return fallback ?? supported[0] }
        let excluded = Set(ranges.filter { $0.quality == 0.0 }.map(\.tag))
        let accepted = ranges.filter { $0.quality > 0.0 }
        var bestLang: String? = nil
        var bestQ = -1.0
        var bestSpec = -1
        for cand in supported {
            let lower = cand.trimmingCharacters(in: .whitespaces).lowercased()
            guard !lower.isEmpty else { continue }
            if excluded.contains(lower) { continue }
            let base = String(lower.split(separator: "-").first ?? Substring(lower))
            if excluded.contains(base) && !accepted.contains(where: { $0.tag == lower }) { continue }
            for r in accepted {
                if r.tag == "*" && excluded.contains("*") { continue }
                let spec = matchScore(candidate: lower, rangeTag: r.tag)
                if spec == 0 { continue }
                if r.quality > bestQ || (r.quality == bestQ && spec > bestSpec) {
                    bestQ = r.quality
                    bestSpec = spec
                    bestLang = cand
                }
            }
        }
        return bestLang ?? fallback
    }
}
