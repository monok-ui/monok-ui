import Foundation

/// Pure Foundation RFC 9110 Section 12.5.3 `Accept-Encoding` negotiator (#47).
/// Zero third-party SDK, RN, or UTS imports.
public final class MonokEncodingService: Sendable {
    public static let shared = MonokEncodingService()

    public init() {}

    private static func parseQ(_ raw: String) -> Double? {
        if raw == "0" || raw == "1" { return Double(raw) }
        if raw.hasPrefix("0.") {
            let f = raw.dropFirst(2)
            guard f.count <= 3, f.allSatisfy({ $0 >= "0" && $0 <= "9" }) else { return nil }
            return Double(raw)
        }
        if raw.hasPrefix("1.") {
            let f = raw.dropFirst(2)
            guard f.count <= 3, f.allSatisfy({ $0 == "0" }) else { return nil }
            return 1.0
        }
        return nil
    }

    public static func negotiate(header: String, supported: [String] = ["br", "gzip", "identity"]) -> String? {
        guard !supported.isEmpty else { return nil }
        let trimmed = header.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return "identity" }
        if header.utf8.contains(where: { $0 == 0x0d || $0 == 0x0a || $0 == 0x00 || $0 == 0x7f }) { return nil }

        var weights: [String: Double] = [:]
        for rawItem in trimmed.split(separator: ",") {
            let item = rawItem.trimmingCharacters(in: .whitespaces)
            guard !item.isEmpty else { continue }
            let parts = item.split(separator: ";")
            let coding = parts[0].trimmingCharacters(in: .whitespaces).lowercased()
            let validCoding = coding == "*" || (!coding.isEmpty && coding.utf8.allSatisfy { b in
                (b >= UInt8(ascii: "a") && b <= UInt8(ascii: "z"))
                    || (b >= UInt8(ascii: "0") && b <= UInt8(ascii: "9"))
                    || b == UInt8(ascii: "-")
            })
            guard validCoding else { continue }
            var q = 1.0
            var ok = true
            for param in parts.dropFirst() {
                let p = param.trimmingCharacters(in: .whitespaces)
                if p.isEmpty { continue }
                guard let eq = p.firstIndex(of: "=") else { ok = false; break }
                let k = p[..<eq].trimmingCharacters(in: .whitespaces).lowercased()
                let v = String(p[p.index(after: eq)...].trimmingCharacters(in: .whitespaces))
                if k == "q" {
                    guard let parsed = parseQ(v) else { ok = false; break }
                    q = parsed
                }
            }
            if ok { weights[coding] = q }
        }

        var best: String? = nil
        var bestQ = -1.0
        let wildQ = weights["*"]
        for cand in supported {
            let lower = cand.trimmingCharacters(in: .whitespaces).lowercased()
            guard !lower.isEmpty else { continue }
            let eff: Double = weights[lower] ?? wildQ ?? (lower == "identity" ? 0.0001 : 0.0)
            if eff <= 0.0 { continue }
            if eff > bestQ {
                bestQ = eff
                best = cand
            }
        }
        return best
    }
}
