import Foundation

#if canImport(UIKit)
import UIKit
#endif

public struct ShareAnchorRect: Codable, Equatable, Sendable {
    public let x: Double
    public let y: Double
    public let width: Double
    public let height: Double

    public init(x: Double, y: Double, width: Double, height: Double) {
        self.x = x
        self.y = y
        self.width = width
        self.height = height
    }
}

public struct ShareRequest: Codable, Equatable, Sendable {
    public let presentationId: String
    public let title: String?
    public let text: String?
    public let url: String?
    public let anchor: ShareAnchorRect?

    public init(
        presentationId: String,
        title: String? = nil,
        text: String? = nil,
        url: String? = nil,
        anchor: ShareAnchorRect? = nil
    ) {
        self.presentationId = presentationId
        self.title = title
        self.text = text
        self.url = url
        self.anchor = anchor
    }

    /// Validates that at least one shareable payload exists and any URL uses `http` or `https`.
    public func validatedURL() -> URL? {
        guard let raw = url?.trimmingCharacters(in: .whitespacesAndNewlines), !raw.isEmpty else {
            return nil
        }
        guard let parsed = URL(string: raw),
              let scheme = parsed.scheme?.lowercased(),
              scheme == "http" || scheme == "https",
              parsed.host != nil else {
            return nil
        }
        return parsed
    }

    public var hasValidPayload: Bool {
        let hasText = !(text?.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ?? true)
        return hasText || validatedURL() != nil
    }
}

public enum ShareOutcome: String, Codable, Sendable {
    case shared
    case dismissed
    case invalid
    case unavailable
}

/// Data-driven native share sheet presenter (`UIActivityViewController`).
/// Zero React Native or uni-app UTS imports. Restricts URL schemes to `http`/`https`.
public final class MonokShareService: @unchecked Sendable {
    public static let shared = MonokShareService()

    public init() {}

    public func present(
        request: ShareRequest,
        completion: @escaping @Sendable (_ presentationId: String, _ outcome: ShareOutcome) -> Void
    ) {
        guard request.hasValidPayload else {
            completion(request.presentationId, .invalid)
            return
        }

        #if canImport(UIKit) && !os(watchOS)
        let showBlock = {
            let scenes = UIApplication.shared.connectedScenes
                .compactMap { $0 as? UIWindowScene }
                .filter { $0.activationState == .foregroundActive || $0.activationState == .foregroundInactive }
            var presenter = scenes.flatMap { $0.windows }.first(where: { $0.isKeyWindow })?.rootViewController
            while let next = presenter?.presentedViewController {
                presenter = next
            }
            guard let host = presenter else {
                completion(request.presentationId, .unavailable)
                return
            }

            var items: [Any] = []
            if let text = request.text?.trimmingCharacters(in: .whitespacesAndNewlines), !text.isEmpty {
                items.append(text)
            }
            if let validUrl = request.validatedURL() {
                items.append(validUrl)
            }
            let vc = UIActivityViewController(activityItems: items, applicationActivities: nil)
            if let title = request.title, !title.isEmpty {
                vc.setValue(title, forKey: "subject")
            }
            if let popover = vc.popoverPresentationController {
                if let rect = request.anchor {
                    popover.sourceView = host.view
                    popover.sourceRect = CGRect(x: rect.x, y: rect.y, width: rect.width, height: rect.height)
                } else {
                    popover.sourceView = host.view
                    popover.sourceRect = CGRect(x: host.view.bounds.midX, y: host.view.bounds.midY, width: 1, height: 1)
                    popover.permittedArrowDirections = []
                }
            }
            vc.completionWithItemsHandler = { _, completed, _, _ in
                completion(request.presentationId, completed ? .shared : .dismissed)
            }
            host.present(vc, animated: true)
        }

        if Thread.isMainThread {
            showBlock()
        } else {
            DispatchQueue.main.async(execute: showBlock)
        }
        #else
        completion(request.presentationId, .unavailable)
        #endif
    }
}
