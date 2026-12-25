import Foundation

public enum NativeToastTone: String, Codable, Sendable {
    case neutral
    case info
    case success
    case warning
    case error
}

public struct NativeToastMessage: Codable, Equatable, Sendable {
    public let id: String
    public let text: String
    public let tone: NativeToastTone
    public let durationMs: Int

    public init(
        id: String,
        text: String,
        tone: NativeToastTone = .neutral,
        durationMs: Int = 2600
    ) {
        self.id = id
        self.text = text
        self.tone = tone
        self.durationMs = max(500, durationMs)
    }
}

/// Bounded pure-Swift queue for simple text native toasts (zero UI framework coupling).
public final class MonokToastQueue: @unchecked Sendable {
    private let lock = NSLock()
    private let maxVisible: Int
    private var items: [NativeToastMessage] = []

    public init(maxVisible: Int = 3) {
        self.maxVisible = max(1, maxVisible)
    }

    public func enqueue(_ message: NativeToastMessage) -> [NativeToastMessage] {
        lock.lock()
        defer { lock.unlock() }
        items.removeAll { $0.id == message.id }
        items.insert(message, at: 0)
        if items.count > maxVisible {
            items = Array(items.prefix(maxVisible))
        }
        return items
    }

    public func dismiss(id: String) -> [NativeToastMessage] {
        lock.lock()
        defer { lock.unlock() }
        items.removeAll { $0.id == id }
        return items
    }

    public func snapshot() -> [NativeToastMessage] {
        lock.lock()
        defer { lock.unlock() }
        return items
    }
}
