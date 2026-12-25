import Foundation

#if canImport(UIKit)
import UIKit
#endif

public struct AlertRequest: Codable, Equatable, Sendable {
    public let presentationId: String
    public let title: String
    public let message: String?
    public let confirmLabel: String
    public let cancelLabel: String?
    public let destructive: Bool
    public let theme: MonokThemePayload?

    public init(
        presentationId: String,
        title: String,
        message: String? = nil,
        confirmLabel: String = "OK",
        cancelLabel: String? = nil,
        destructive: Bool = false,
        theme: MonokThemePayload? = nil
    ) {
        self.presentationId = presentationId
        self.title = title
        self.message = message
        self.confirmLabel = confirmLabel
        self.cancelLabel = cancelLabel
        self.destructive = destructive
        self.theme = theme
    }
}

public enum AlertOutcome: String, Codable, Sendable {
    case confirmed
    case cancelled
    case unavailable
}

/// Data-driven OS confirmation Alert presenter (`.alert` style).
/// Zero React Native or uni-app UTS imports.
public final class MonokAlertService: @unchecked Sendable {
    public static let shared = MonokAlertService()

    public init() {}

    public func present(
        request: AlertRequest,
        completion: @escaping @Sendable (_ presentationId: String, _ outcome: AlertOutcome) -> Void
    ) {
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

            let alert = UIAlertController(
                title: request.title,
                message: request.message,
                preferredStyle: .alert
            )
            if let theme = request.theme {
                alert.overrideUserInterfaceStyle = theme.userInterfaceStyle
                if let actionColor = theme.actionUIColor {
                    alert.view.tintColor = actionColor
                }
            }
            if let cancelLabel = request.cancelLabel {
                alert.addAction(UIAlertAction(title: cancelLabel, style: .cancel) { _ in
                    completion(request.presentationId, .cancelled)
                })
            }
            alert.addAction(
                UIAlertAction(
                    title: request.confirmLabel,
                    style: request.destructive ? .destructive : .default
                ) { _ in
                    completion(request.presentationId, .confirmed)
                }
            )
            host.present(alert, animated: true)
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
