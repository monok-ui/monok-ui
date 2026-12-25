import Foundation

#if canImport(UIKit)
import UIKit
#endif

public enum LinkingOutcome: String, Codable, Equatable, Sendable {
    case opened
    case blockedScheme = "blocked_scheme"
    case blockedHost = "blocked_host"
    case invalidUrl = "invalid_url"
    case unavailable
}

public struct OpenUrlRequest: Codable, Equatable, Sendable {
    public static let maxUrlLength: Int = 2048

    public let url: String
    public let allowedDomains: [String]
    public let allowHttp: Bool
    public let allowMailtoTel: Bool

    public init(
        url: String,
        allowedDomains: [String] = [],
        allowHttp: Bool = false,
        allowMailtoTel: Bool = false
    ) {
        self.url = url
        self.allowedDomains = allowedDomains
        self.allowHttp = allowHttp
        self.allowMailtoTel = allowMailtoTel
    }
}

/// Pure Foundation & UIKit safe external URL opener inspired by `expo-linking` security rules.
/// Blocks `javascript:`, `file:`, `data:`, `intent:`, embedded credentials, and suffix-spoofed hosts.
/// Zero React Native or uni-app UTS imports.
public final class MonokLinkingService: @unchecked Sendable {
    public static let shared = MonokLinkingService()

    public init() {}

    public static func hostMatchesAllowlist(_ host: String, allowlist: [String]) -> Bool {
        if allowlist.isEmpty { return true }
        let normalizedHost = host.lowercased()
        for rawPattern in allowlist {
            let pattern = rawPattern.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
            if pattern.isEmpty { continue }
            if pattern.hasPrefix("*.") {
                let base = String(pattern.dropFirst(2))
                if !base.isEmpty && (normalizedHost == base || normalizedHost.hasSuffix(".\(base)")) {
                    return true
                }
            } else if normalizedHost == pattern {
                return true
            }
        }
        return false
    }

    /// Pure validator testable on macOS CLI (`swift test`) and iOS Simulator.
    public static func validateUrl(_ request: OpenUrlRequest) -> (outcome: LinkingOutcome, parsed: URL?) {
        let trimmed = request.url.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty, trimmed.count <= OpenUrlRequest.maxUrlLength else {
            return (.invalidUrl, nil)
        }
        if trimmed.unicodeScalars.contains(where: { $0.value < 0x20 || $0.value == 0x7F }) {
            return (.invalidUrl, nil)
        }
        guard let components = URLComponents(string: trimmed),
              let scheme = components.scheme?.lowercased(),
              let url = components.url else {
            return (.invalidUrl, nil)
        }
        if scheme == "mailto" || scheme == "tel" {
            return request.allowMailtoTel ? (.opened, url) : (.blockedScheme, nil)
        }
        guard scheme == "https" || (request.allowHttp && scheme == "http") else {
            return (.blockedScheme, nil)
        }
        if components.user != nil || components.password != nil {
            return (.invalidUrl, nil)
        }
        guard let host = components.host, !host.isEmpty else {
            return (.invalidUrl, nil)
        }
        guard hostMatchesAllowlist(host, allowlist: request.allowedDomains) else {
            return (.blockedHost, nil)
        }
        return (.opened, url)
    }

    public func openExternalUrl(
        _ request: OpenUrlRequest,
        completion: @escaping @Sendable (LinkingOutcome) -> Void
    ) {
        let check = Self.validateUrl(request)
        guard check.outcome == .opened, let url = check.parsed else {
            completion(check.outcome)
            return
        }

        #if canImport(UIKit) && !os(watchOS)
        let openBlock = {
            UIApplication.shared.open(url, options: [:]) { success in
                completion(success ? .opened : .unavailable)
            }
        }
        if Thread.isMainThread {
            openBlock()
        } else {
            DispatchQueue.main.async(execute: openBlock)
        }
        #else
        completion(.unavailable)
        #endif
    }
}
