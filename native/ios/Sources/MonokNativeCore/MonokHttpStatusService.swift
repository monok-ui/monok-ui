import Foundation

/// Pure RFC 9110 §15 HTTP status code classifier & retryability guard (#50 milestone).
public enum MonokHttpStatusService {
    private static let retryableCodes: Set<Int> = [408, 425, 429, 500, 502, 503, 504]

    public static func statusClass(_ code: Int) -> String? {
        guard code >= 100 && code <= 599 else { return nil }
        return "\(code / 100)xx"
    }

    public static func isRetryable(_ code: Int) -> Bool {
        guard code >= 100 && code <= 599 else { return false }
        return retryableCodes.contains(code)
    }
}
