import Foundation

#if canImport(Network)
import Network
#endif

public enum NetworkTransport: String, Codable, Equatable, Sendable {
    case wifi
    case cellular
    case ethernet
    case other
    case none
}

public enum NetworkReachability: String, Codable, Equatable, Sendable {
    case online
    case unvalidated
    case offline
}

public struct NetworkSnapshot: Codable, Equatable, Sendable {
    public let reachability: NetworkReachability
    public let transport: NetworkTransport
    public let isExpensive: Bool
    public let isConstrained: Bool

    public init(
        reachability: NetworkReachability,
        transport: NetworkTransport,
        isExpensive: Bool = false,
        isConstrained: Bool = false
    ) {
        self.reachability = reachability
        self.transport = transport
        self.isExpensive = isExpensive
        self.isConstrained = isConstrained
    }

    public var shouldDegradeMedia: Bool {
        return reachability != .online || isExpensive || isConstrained
    }
}

/// Pure Foundation & Network.framework connectivity monitor inspired by iOS `NWPathMonitor`.
/// Uses `[weak self]` inside `pathUpdateHandler` and explicit `stop()`/`cancel()` to avoid leaks.
/// Zero React Native or uni-app UTS imports.
public final class MonokNetworkService: @unchecked Sendable {
    public static let shared = MonokNetworkService()

    #if canImport(Network)
    private var monitor: NWPathMonitor?
    private let queue = DispatchQueue(label: "ui.monok.network-monitor")
    #endif

    public init() {}

    /// Pure deterministic classifier testable on macOS CLI (`swift test`) without toggling Wi-Fi.
    public static func classify(
        isSatisfied: Bool,
        isValidated: Bool,
        transport: NetworkTransport,
        isExpensive: Bool,
        isConstrained: Bool
    ) -> NetworkSnapshot {
        if !isSatisfied || transport == .none {
            return NetworkSnapshot(
                reachability: .offline,
                transport: .none,
                isExpensive: false,
                isConstrained: false
            )
        }
        return NetworkSnapshot(
            reachability: isValidated ? .online : .unvalidated,
            transport: transport,
            isExpensive: isExpensive,
            isConstrained: isConstrained
        )
    }

    public func start(onChange: @escaping @Sendable (NetworkSnapshot) -> Void) {
        stop()
        #if canImport(Network)
        let nwMonitor = NWPathMonitor()
        nwMonitor.pathUpdateHandler = { [weak self] path in
            guard self != nil else { return }
            let transport: NetworkTransport
            if path.usesInterfaceType(.wifi) {
                transport = .wifi
            } else if path.usesInterfaceType(.cellular) {
                transport = .cellular
            } else if path.usesInterfaceType(.wiredEthernet) {
                transport = .ethernet
            } else if path.status == .satisfied {
                transport = .other
            } else {
                transport = .none
            }
            let snap = Self.classify(
                isSatisfied: path.status == .satisfied,
                isValidated: path.status == .satisfied,
                transport: transport,
                isExpensive: path.isExpensive,
                isConstrained: path.isConstrained
            )
            onChange(snap)
        }
        monitor = nwMonitor
        nwMonitor.start(queue: queue)
        #else
        onChange(NetworkSnapshot(reachability: .offline, transport: .none))
        #endif
    }

    public func stop() {
        #if canImport(Network)
        monitor?.cancel()
        monitor = nil
        #endif
    }

    deinit {
        stop()
    }
}
