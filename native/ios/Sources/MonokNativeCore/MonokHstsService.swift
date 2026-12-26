import Foundation

public struct MonokHstsPolicy: Sendable, Equatable {
    public let maxAge: Int64
    public let includeSubDomains: Bool
    public let preload: Bool
    public let preloadEligible: Bool

    public init(maxAge: Int64, includeSubDomains: Bool, preload: Bool, preloadEligible: Bool) {
        self.maxAge = maxAge
        self.includeSubDomains = includeSubDomains
        self.preload = preload
        self.preloadEligible = preloadEligible
    }
}

/// Pure RFC 6797 `Strict-Transport-Security` header parser & preload eligibility guard.
public enum MonokHstsService {
    private static let preloadMinSeconds: Int64 = 31_536_000

    public static func parse(_ header: String?) -> MonokHstsPolicy? {
        guard let header = header else { return nil }
        for scalar in header.unicodeScalars {
            if scalar.value < 0x20 || scalar.value == 0x7f { return nil }
        }
        let trimmed = header.trimmingCharacters(in: .whitespaces)
        if trimmed.isEmpty { return nil }

        var maxAge: Int64? = nil
        var includeSubDomains = false
        var preload = false
        var seen = Set<String>()

        for rawPart in trimmed.split(separator: ";", omittingEmptySubsequences: false) {
            let part = rawPart.trimmingCharacters(in: .whitespaces)
            if part.isEmpty { continue }
            let eqIdx = part.firstIndex(of: "=")
            let name = (eqIdx == nil ? part : String(part[..<eqIdx!]))
                .trimmingCharacters(in: .whitespaces)
                .lowercased()
            if name.isEmpty || seen.contains(name) { return nil }
            seen.insert(name)

            if name == "max-age" {
                guard let eq = eqIdx else { return nil }
                var val = String(part[part.index(after: eq)...]).trimmingCharacters(in: .whitespaces)
                if val.count >= 2 && val.hasPrefix("\"") && val.hasSuffix("\"") {
                    val = String(val.dropFirst().dropLast())
                }
                if val.isEmpty || !val.allSatisfy({ $0.isASCII && $0.isNumber }) { return nil }
                guard let parsed = Int64(val), parsed >= 0 else { return nil }
                maxAge = parsed
            } else if name == "includesubdomains" {
                if eqIdx != nil { return nil }
                includeSubDomains = true
            } else if name == "preload" {
                if eqIdx != nil { return nil }
                preload = true
            }
        }

        guard let age = maxAge else { return nil }
        let eligible = age >= preloadMinSeconds && includeSubDomains && preload
        return MonokHstsPolicy(
            maxAge: age,
            includeSubDomains: includeSubDomains,
            preload: preload,
            preloadEligible: eligible
        )
    }

    public static func isPreloadEligible(_ header: String?) -> Bool {
        return parse(header)?.preloadEligible == true
    }
}
