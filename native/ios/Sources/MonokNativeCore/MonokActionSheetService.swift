import Foundation

#if canImport(UIKit)
import UIKit
#endif

public enum ActionSheetItemStyle: String, Codable, Sendable {
    case `default`
    case cancel
    case destructive
}

public struct ActionSheetItem: Codable, Equatable, Sendable {
    public let id: String
    public let label: String
    public let style: ActionSheetItemStyle
    public let disabled: Bool

    public init(
        id: String,
        label: String,
        style: ActionSheetItemStyle = .default,
        disabled: Bool = false
    ) {
        self.id = id
        self.label = label
        self.style = style
        self.disabled = disabled
    }
}

public struct ActionSheetAnchor: Codable, Equatable, Sendable {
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

public struct ActionSheetRequest: Codable, Equatable, Sendable {
    public let presentationId: String
    public let title: String?
    public let message: String?
    public let items: [ActionSheetItem]
    public let allowInteractiveDismiss: Bool
    public let theme: MonokThemePayload?
    public let anchor: ActionSheetAnchor?

    public init(
        presentationId: String,
        title: String? = nil,
        message: String? = nil,
        items: [ActionSheetItem],
        allowInteractiveDismiss: Bool = true,
        theme: MonokThemePayload? = nil,
        anchor: ActionSheetAnchor? = nil
    ) {
        self.presentationId = presentationId
        self.title = title
        self.message = message
        self.items = items
        self.allowInteractiveDismiss = allowInteractiveDismiss
        self.theme = theme
        self.anchor = anchor
    }
}

public enum ActionSheetDismissReason: String, Codable, Sendable {
    case itemSelect = "item_select"
    case cancel = "cancel"
    case backdrop = "backdrop"
    case programmatic = "programmatic"
}

public struct ActionSheetCallbacks: Sendable {
    public let onRequestClose: @Sendable (_ presentationId: String, _ reason: ActionSheetDismissReason) -> Void
    public let onWillDismiss: @Sendable (_ presentationId: String, _ reason: ActionSheetDismissReason) -> Void
    public let onDidDismiss: @Sendable (_ presentationId: String, _ reason: ActionSheetDismissReason) -> Void
    public let onSelect: @Sendable (_ presentationId: String, _ itemId: String) -> Void

    public init(
        onRequestClose: @escaping @Sendable (_ presentationId: String, _ reason: ActionSheetDismissReason) -> Void,
        onWillDismiss: @escaping @Sendable (_ presentationId: String, _ reason: ActionSheetDismissReason) -> Void,
        onDidDismiss: @escaping @Sendable (_ presentationId: String, _ reason: ActionSheetDismissReason) -> Void,
        onSelect: @escaping @Sendable (_ presentationId: String, _ itemId: String) -> Void
    ) {
        self.onRequestClose = onRequestClose
        self.onWillDismiss = onWillDismiss
        self.onDidDismiss = onDidDismiss
        self.onSelect = onSelect
    }
}

/// Data-driven native ActionSheet presenter with three-phase controlled dismissal
/// (`onRequestClose` -> `onWillDismiss` -> `onDidDismiss`) tagged with `presentationId`.
/// Zero React Native or uni-app UTS imports.
public final class MonokActionSheetService: NSObject, @unchecked Sendable {
    public static let shared = MonokActionSheetService()

    private let lock = NSLock()
    private var activePresentationId: String?
    private var activeAllowInteractiveDismiss: Bool = true
    private var activeCallbacks: ActionSheetCallbacks?

    #if canImport(UIKit) && !os(watchOS)
    private weak var activeController: UIAlertController?
    #endif

    public override init() {
        super.init()
    }

    public func currentPresentationId() -> String? {
        lock.lock()
        defer { lock.unlock() }
        return activePresentationId
    }

    /// Presents a data-driven ActionSheet. Returns `false` if UIKit is unavailable or no host controller exists.
    @discardableResult
    public func present(
        request: ActionSheetRequest,
        callbacks: ActionSheetCallbacks
    ) -> Bool {
        #if canImport(UIKit) && !os(watchOS)
        let presentBlock = { [weak self] in
            guard let self else { return }
            guard let presenter = Self.topViewController() else {
                callbacks.onRequestClose(request.presentationId, .programmatic)
                callbacks.onWillDismiss(request.presentationId, .programmatic)
                callbacks.onDidDismiss(request.presentationId, .programmatic)
                return
            }

            if let existingId = self.currentPresentationId(), existingId != request.presentationId {
                self.dismiss(presentationId: existingId, reason: .programmatic)
            }

            self.lock.lock()
            self.activePresentationId = request.presentationId
            self.activeAllowInteractiveDismiss = request.allowInteractiveDismiss
            self.activeCallbacks = callbacks
            self.lock.unlock()

            let alert = UIAlertController(
                title: request.title,
                message: request.message,
                preferredStyle: .actionSheet
            )

            if let theme = request.theme {
                alert.overrideUserInterfaceStyle = theme.userInterfaceStyle
                if let actionColor = theme.actionUIColor {
                    alert.view.tintColor = actionColor
                }
            }

            alert.isModalInPresentation = !request.allowInteractiveDismiss

            for item in request.items {
                let uiStyle: UIAlertAction.Style
                switch item.style {
                case .default:
                    uiStyle = .default
                case .cancel:
                    uiStyle = .cancel
                case .destructive:
                    uiStyle = .destructive
                }

                let action = UIAlertAction(title: item.label, style: uiStyle) { [weak self] _ in
                    guard let self else { return }
                    let reason: ActionSheetDismissReason = item.style == .cancel ? .cancel : .itemSelect
                    self.emitSelectAndClose(
                        presentationId: request.presentationId,
                        itemId: item.id,
                        reason: reason,
                        emitSelect: item.style != .cancel
                    )
                }
                action.isEnabled = !item.disabled
                alert.addAction(action)
            }

            if let popover = alert.popoverPresentationController {
                popover.sourceView = presenter.view
                if let anchor = request.anchor {
                    popover.sourceRect = CGRect(
                        x: anchor.x,
                        y: anchor.y,
                        width: max(anchor.width, 1),
                        height: max(anchor.height, 1)
                    )
                } else {
                    popover.sourceRect = CGRect(
                        x: presenter.view.bounds.midX,
                        y: presenter.view.bounds.midY,
                        width: 1,
                        height: 1
                    )
                    popover.permittedArrowDirections = []
                }
            }

            self.lock.lock()
            self.activeController = alert
            self.lock.unlock()

            presenter.present(alert, animated: true) {
                alert.presentationController?.delegate = self
            }
        }

        if Thread.isMainThread {
            presentBlock()
        } else {
            DispatchQueue.main.async(execute: presentBlock)
        }
        return true
        #else
        _ = request
        _ = callbacks
        return false
        #endif
    }

    /// Programmatically closes the active sheet matching `presentationId`.
    public func dismiss(
        presentationId: String,
        reason: ActionSheetDismissReason = .programmatic
    ) {
        #if canImport(UIKit) && !os(watchOS)
        let dismissBlock = { [weak self] in
            guard let self else { return }
            self.lock.lock()
            guard self.activePresentationId == presentationId else {
                self.lock.unlock()
                return
            }
            let controller = self.activeController
            let callbacks = self.activeCallbacks
            self.activePresentationId = nil
            self.activeController = nil
            self.activeCallbacks = nil
            self.lock.unlock()

            callbacks?.onWillDismiss(presentationId, reason)
            if let controller, controller.presentingViewController != nil {
                controller.dismiss(animated: true) {
                    callbacks?.onDidDismiss(presentationId, reason)
                }
            } else {
                callbacks?.onDidDismiss(presentationId, reason)
            }
        }

        if Thread.isMainThread {
            dismissBlock()
        } else {
            DispatchQueue.main.async(execute: dismissBlock)
        }
        #else
        lock.lock()
        guard activePresentationId == presentationId else {
            lock.unlock()
            return
        }
        let callbacks = activeCallbacks
        activePresentationId = nil
        activeCallbacks = nil
        lock.unlock()

        callbacks?.onWillDismiss(presentationId, reason)
        callbacks?.onDidDismiss(presentationId, reason)
        #endif
    }

    private func emitSelectAndClose(
        presentationId: String,
        itemId: String,
        reason: ActionSheetDismissReason,
        emitSelect: Bool
    ) {
        lock.lock()
        guard activePresentationId == presentationId else {
            lock.unlock()
            return
        }
        let callbacks = activeCallbacks
        activePresentationId = nil
        #if canImport(UIKit) && !os(watchOS)
        activeController = nil
        #endif
        activeCallbacks = nil
        lock.unlock()

        if emitSelect {
            callbacks?.onSelect(presentationId, itemId)
        }
        callbacks?.onRequestClose(presentationId, reason)
        callbacks?.onWillDismiss(presentationId, reason)
        callbacks?.onDidDismiss(presentationId, reason)
    }

    #if canImport(UIKit) && !os(watchOS)
    private static func topViewController() -> UIViewController? {
        let scenes = UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .filter { $0.activationState == .foregroundActive || $0.activationState == .foregroundInactive }
        let root = scenes
            .flatMap { $0.windows }
            .first(where: { $0.isKeyWindow })?
            .rootViewController
        var current = root
        while let presented = current?.presentedViewController {
            current = presented
        }
        return current
    }
    #endif
}

#if canImport(UIKit) && !os(watchOS)
extension MonokActionSheetService: UIAdaptivePresentationControllerDelegate {
    public func presentationControllerShouldDismiss(_ presentationController: UIPresentationController) -> Bool {
        lock.lock()
        let allowed = activeAllowInteractiveDismiss
        let presentationId = activePresentationId
        let callbacks = activeCallbacks
        lock.unlock()

        if !allowed, let presentationId {
            callbacks?.onRequestClose(presentationId, .backdrop)
        }
        return allowed
    }

    public func presentationControllerWillDismiss(_ presentationController: UIPresentationController) {
        lock.lock()
        let presentationId = activePresentationId
        let callbacks = activeCallbacks
        lock.unlock()

        if let presentationId {
            callbacks?.onRequestClose(presentationId, .backdrop)
            callbacks?.onWillDismiss(presentationId, .backdrop)
        }
    }

    public func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
        lock.lock()
        guard let presentationId = activePresentationId else {
            lock.unlock()
            return
        }
        let callbacks = activeCallbacks
        activePresentationId = nil
        activeController = nil
        activeCallbacks = nil
        lock.unlock()

        callbacks?.onDidDismiss(presentationId, .backdrop)
    }
}
#endif
