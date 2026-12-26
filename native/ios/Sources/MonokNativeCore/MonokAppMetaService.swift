import Foundation

public enum AppInstallChannel: String, Codable, Equatable, Sendable {
    case debug
    case testflight
    case appstore
    case play
    case sideload
    case unknown
}

public struct AppMetaSnapshot: Codable, Equatable, Sendable {
    public let appVersion: String
    public let buildNumber: String
    public let bundleId: String
    public let installChannel: AppInstallChannel
    public let isDebugBuild: Bool

    public init(
        appVersion: String,
        buildNumber: String,
        bundleId: String,
        installChannel: AppInstallChannel,
        isDebugBuild: Bool
    ) {
        self.appVersion = appVersion
        self.buildNumber = buildNumber
        self.bundleId = bundleId
        self.installChannel = installChannel
        self.isDebugBuild = isDebugBuild
    }
}

/// Pure Foundation application version, build number, bundle identifier, install channel,
/// and semantic-version comparison service inspired by `expo-application`.
/// Zero third-party SDK, React Native, or uni-app UTS imports.
public final class MonokAppMetaService: Sendable {
    public static let shared = MonokAppMetaService()

    public init() {}

    /// Parses core numeric `major.minor.patch` components (stripping optional leading `v` and suffix).
    public static func parseCoreSemver(_ raw: String) -> [Int] {
        var cleaned = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        if cleaned.hasPrefix("v") || cleaned.hasPrefix("V") {
            cleaned.removeFirst()
        }
        let core = cleaned.split(separator: "-", maxSplits: 1, omittingEmptySubsequences: true)
            .first?
            .split(separator: "+", maxSplits: 1, omittingEmptySubsequences: true)
            .first
            .map(String.init) ?? ""
        if core.isEmpty { return [0, 0, 0] }
        let parts = core.split(separator: ".").map { Int($0) ?? 0 }
        return [
            parts.count > 0 ? max(0, parts[0]) : 0,
            parts.count > 1 ? max(0, parts[1]) : 0,
            parts.count > 2 ? max(0, parts[2]) : 0
        ]
    }

    /// Returns `-1` when `lhs < rhs`, `0` when equal, and `1` when `lhs > rhs`.
    public static func compareSemver(_ lhs: String, _ rhs: String) -> Int {
        let a = parseCoreSemver(lhs)
        let b = parseCoreSemver(rhs)
        for i in 0..<3 {
            if a[i] < b[i] { return -1 }
            if a[i] > b[i] { return 1 }
        }
        return 0
    }

    public static func inferChannel(
        isDebug: Bool,
        receiptLastPathComponent: String?
    ) -> AppInstallChannel {
        if isDebug { return .debug }
        guard let last = receiptLastPathComponent?.lowercased(), !last.isEmpty else {
            return .unknown
        }
        if last == "sandboxreceipt" { return .testflight }
        if last == "receipt" { return .appstore }
        return .unknown
    }

    public func currentSnapshot(bundle: Bundle = .main) -> AppMetaSnapshot {
        let version = (bundle.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String)?
            .trimmingCharacters(in: .whitespacesAndNewlines)
        let build = (bundle.object(forInfoDictionaryKey: "CFBundleVersion") as? String)?
            .trimmingCharacters(in: .whitespacesAndNewlines)
        let bundleId = (bundle.bundleIdentifier ?? "unknown")
            .trimmingCharacters(in: .whitespacesAndNewlines)

        #if DEBUG
        let debugBuild = true
        #else
        let debugBuild = false
        #endif

        let receiptName = bundle.appStoreReceiptURL?.lastPathComponent
        let channel = Self.inferChannel(isDebug: debugBuild, receiptLastPathComponent: receiptName)

        return AppMetaSnapshot(
            appVersion: (version?.isEmpty == false) ? version! : "0.0.0",
            buildNumber: (build?.isEmpty == false) ? build! : "0",
            bundleId: bundleId.isEmpty ? "unknown" : bundleId,
            installChannel: channel,
            isDebugBuild: debugBuild
        )
    }
}
