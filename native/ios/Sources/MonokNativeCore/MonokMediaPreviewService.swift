import Foundation

public struct MediaPreviewItem: Codable, Equatable, Sendable {
    public let url: String
    public let kind: String
    public let caption: String?

    public init(url: String, kind: String = "image", caption: String? = nil) {
        self.url = url
        self.kind = kind
        self.caption = caption
    }
}

public struct MediaPreviewRequest: Codable, Equatable, Sendable {
    public let presentationId: String
    public let items: [MediaPreviewItem]
    public let initialIndex: Int
    public let theme: MonokThemePayload?

    public init(
        presentationId: String,
        items: [MediaPreviewItem],
        initialIndex: Int = 0,
        theme: MonokThemePayload? = nil
    ) {
        self.presentationId = presentationId
        self.items = items
        self.initialIndex = initialIndex
        self.theme = theme
    }
}

/// Pure-Swift MediaPreview contract & URL/index guard (no RN/UTS imports).
public final class MonokMediaPreviewService: @unchecked Sendable {
    public static let shared = MonokMediaPreviewService()

    public init() {}

    public static func isAllowedMediaUrl(_ raw: String) -> Bool {
        let lower = raw.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        return lower.hasPrefix("https://") || lower.hasPrefix("http://") || lower.hasPrefix("file://")
    }

    public static func clampIndex(_ index: Int, count: Int) -> Int {
        guard count > 0 else { return 0 }
        return min(count - 1, max(0, index))
    }
}
