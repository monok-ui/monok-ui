import Foundation

public struct WheelPickerOption: Codable, Equatable, Sendable {
    public let value: String
    public let label: String

    public init(value: String, label: String) {
        self.value = value
        self.label = label
    }
}

public struct WheelPickerRequest: Codable, Equatable, Sendable {
    public let presentationId: String
    public let title: String?
    public let columns: [[WheelPickerOption]]
    public let selectedIndices: [Int]
    public let theme: MonokThemePayload?

    public init(
        presentationId: String,
        title: String? = nil,
        columns: [[WheelPickerOption]],
        selectedIndices: [Int] = [],
        theme: MonokThemePayload? = nil
    ) {
        self.presentationId = presentationId
        self.title = title
        self.columns = columns
        self.selectedIndices = selectedIndices
        self.theme = theme
    }
}

/// Pure-Swift WheelPicker multi-column schema & index normalization service.
public final class MonokWheelPickerService: @unchecked Sendable {
    public static let shared = MonokWheelPickerService()

    public init() {}

    public static func normalizeIndices(_ indices: [Int], columns: [[WheelPickerOption]]) -> [Int] {
        return columns.enumerated().map { idx, col in
            guard !col.isEmpty else { return 0 }
            let raw = idx < indices.count ? indices[idx] : 0
            return min(col.count - 1, max(0, raw))
        }
    }
}
