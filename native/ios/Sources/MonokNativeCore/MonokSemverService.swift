import Foundation

public struct MonokParsedSemver: Equatable, Sendable {
    public let major: Int
    public let minor: Int
    public let patch: Int
    public let prerelease: [String]
    public let build: String?
    public let isPrerelease: Bool

    public init(major: Int, minor: Int, patch: Int, prerelease: [String], build: String?) {
        self.major = major
        self.minor = minor
        self.patch = patch
        self.prerelease = prerelease
        self.build = build
        self.isPrerelease = !prerelease.isEmpty
    }
}

/// Pure Foundation SemVer 2.0.0 parser & precedence comparator (ignores `+build` metadata,
/// numeric prerelease identifiers < non-numeric). Zero third-party SDK, RN, or UTS imports.
public final class MonokSemverService: Sendable {
    public static let shared = MonokSemverService()

    public init() {}

    public static func parse(_ raw: String) -> MonokParsedSemver? {
        var s = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.hasPrefix("v") || s.hasPrefix("V") { s.removeFirst() }
        let buildSplit = s.split(separator: "+", maxSplits: 1, omittingEmptySubsequences: false)
        if buildSplit.count > 1 && buildSplit[1].isEmpty { return nil }
        let coreAndPre = String(buildSplit[0])
        let build = buildSplit.count > 1 ? String(buildSplit[1]) : nil
        if let b = build, b.split(separator: ".", omittingEmptySubsequences: false).contains(where: { $0.isEmpty }) {
            return nil
        }

        let preSplit = coreAndPre.split(separator: "-", maxSplits: 1, omittingEmptySubsequences: false)
        if preSplit.count > 1 && preSplit[1].isEmpty { return nil }
        let coreParts = preSplit[0].split(separator: ".", omittingEmptySubsequences: false)
        guard coreParts.count == 3,
              let major = Int(coreParts[0]), major >= 0,
              let minor = Int(coreParts[1]), minor >= 0,
              let patch = Int(coreParts[2]), patch >= 0 else {
            return nil
        }
        let prerelease: [String] = preSplit.count > 1 && !preSplit[1].isEmpty
            ? preSplit[1].split(separator: ".", omittingEmptySubsequences: false).map(String.init)
            : []
        if prerelease.contains(where: { $0.isEmpty }) { return nil }
        return MonokParsedSemver(major: major, minor: minor, patch: patch, prerelease: prerelease, build: build)
    }

    public static func compare(_ lhsRaw: String, _ rhsRaw: String) -> Int? {
        guard let a = parse(lhsRaw), let b = parse(rhsRaw) else { return nil }
        if a.major != b.major { return a.major < b.major ? -1 : 1 }
        if a.minor != b.minor { return a.minor < b.minor ? -1 : 1 }
        if a.patch != b.patch { return a.patch < b.patch ? -1 : 1 }
        if a.prerelease.isEmpty && b.prerelease.isEmpty { return 0 }
        if a.prerelease.isEmpty { return 1 }
        if b.prerelease.isEmpty { return -1 }

        let count = min(a.prerelease.count, b.prerelease.count)
        for i in 0..<count {
            let x = a.prerelease[i]
            let y = b.prerelease[i]
            if x == y { continue }
            let xNum = Int(x)
            let yNum = Int(y)
            if let xn = xNum, let yn = yNum {
                return xn < yn ? -1 : 1
            }
            if xNum != nil { return -1 }
            if yNum != nil { return 1 }
            return x < y ? -1 : 1
        }
        if a.prerelease.count == b.prerelease.count { return 0 }
        return a.prerelease.count < b.prerelease.count ? -1 : 1
    }
}
