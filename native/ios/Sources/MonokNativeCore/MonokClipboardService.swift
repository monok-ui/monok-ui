import Foundation

#if canImport(UIKit)
import UIKit
#endif

public enum ClipboardOutcome: String, Codable, Equatable, Sendable {
    case ok
    case empty
    case payloadTooLarge = "payload_too_large"
    case invalidExpiration = "invalid_expiration"
    case unavailable
}

public struct ClipboardWriteRequest: Codable, Equatable, Sendable {
    public static let defaultMaxUtf8Bytes: Int = 1_048_576
    public static let maxExpirationSeconds: Double = 604_800 // 7 days

    public let presentationId: String
    public let text: String
    public let isSensitive: Bool
    public let localOnly: Bool?
    public let expiresInSeconds: Double?
    public let maxUtf8Bytes: Int
    public let label: String?

    public init(
        presentationId: String = "clipboard",
        text: String,
        isSensitive: Bool = false,
        localOnly: Bool? = nil,
        expiresInSeconds: Double? = nil,
        maxUtf8Bytes: Int = ClipboardWriteRequest.defaultMaxUtf8Bytes,
        label: String? = nil
    ) {
        self.presentationId = presentationId
        self.text = text
        self.isSensitive = isSensitive
        self.localOnly = localOnly
        self.expiresInSeconds = expiresInSeconds
        self.maxUtf8Bytes = maxUtf8Bytes
        self.label = label
    }

    public var effectiveLocalOnly: Bool {
        return localOnly ?? isSensitive
    }
}

public struct ClipboardWriteResult: Codable, Equatable, Sendable {
    public let outcome: ClipboardOutcome
    public let byteLength: Int
    public let localOnlyApplied: Bool
    public let expirationApplied: Bool

    public init(
        outcome: ClipboardOutcome,
        byteLength: Int = 0,
        localOnlyApplied: Bool = false,
        expirationApplied: Bool = false
    ) {
        self.outcome = outcome
        self.byteLength = byteLength
        self.localOnlyApplied = localOnlyApplied
        self.expirationApplied = expirationApplied
    }
}

/// Pure Foundation & UIKit native clipboard service inspired by Expo Clipboard & iOS 16+ privacy rules.
/// - `hasString()` uses `UIPasteboard.general.hasStrings` silently without triggering iOS paste banners.
/// - Sensitive writes default `localOnly` to `true` (blocking Universal Clipboard leakage) and support `expirationDate`.
/// Zero React Native or uni-app UTS imports.
public final class MonokClipboardService: @unchecked Sendable {
    public static let shared = MonokClipboardService()

    public init() {}

    /// Pure Foundation validator testable on both macOS CLI (`swift test`) and iOS Simulator.
    public static func validateWrite(_ request: ClipboardWriteRequest) -> ClipboardWriteResult {
        if let ttl = request.expiresInSeconds {
            guard ttl.isFinite && ttl > 0 && ttl <= ClipboardWriteRequest.maxExpirationSeconds else {
                return ClipboardWriteResult(outcome: .invalidExpiration)
            }
        }
        let byteLength = request.text.utf8.count
        if byteLength == 0 {
            return ClipboardWriteResult(outcome: .empty)
        }
        let safeLimit = request.maxUtf8Bytes > 0 ? request.maxUtf8Bytes : ClipboardWriteRequest.defaultMaxUtf8Bytes
        if byteLength > safeLimit {
            return ClipboardWriteResult(outcome: .payloadTooLarge, byteLength: byteLength)
        }
        return ClipboardWriteResult(
            outcome: .ok,
            byteLength: byteLength,
            localOnlyApplied: request.effectiveLocalOnly,
            expirationApplied: request.expiresInSeconds != nil
        )
    }

    public func hasString() -> Bool {
        #if canImport(UIKit) && !os(watchOS)
        return UIPasteboard.general.hasStrings
        #else
        return false
        #endif
    }

    public func setString(_ request: ClipboardWriteRequest) -> ClipboardWriteResult {
        let validation = Self.validateWrite(request)
        guard validation.outcome == .ok else {
            return validation
        }

        #if canImport(UIKit) && !os(watchOS)
        let writeBlock = {
            var options: [UIPasteboard.OptionsKey: Any] = [:]
            if request.effectiveLocalOnly {
                options[.localOnly] = true
            }
            if let ttl = request.expiresInSeconds {
                options[.expirationDate] = Date().addingTimeInterval(ttl)
            }
            UIPasteboard.general.setItems(
                [["public.utf8-plain-text": request.text]],
                options: options
            )
        }
        if Thread.isMainThread {
            writeBlock()
        } else {
            DispatchQueue.main.sync(execute: writeBlock)
        }
        return validation
        #else
        return ClipboardWriteResult(
            outcome: .unavailable,
            byteLength: validation.byteLength,
            localOnlyApplied: false,
            expirationApplied: false
        )
        #endif
    }

    public func getString() -> String? {
        #if canImport(UIKit) && !os(watchOS)
        return UIPasteboard.general.string
        #else
        return nil
        #endif
    }

    public func clear() -> Bool {
        #if canImport(UIKit) && !os(watchOS)
        let clearBlock = {
            UIPasteboard.general.items = []
        }
        if Thread.isMainThread {
            clearBlock()
        } else {
            DispatchQueue.main.sync(execute: clearBlock)
        }
        return true
        #else
        return false
        #endif
    }
}
