import Foundation

#if canImport(UIKit)
import UIKit
#endif

public enum DatePickerMode: String, Codable, Sendable {
    case date
    case time
    case datetime
}

public struct DatePickerRequest: Codable, Equatable, Sendable {
    public let presentationId: String
    public let mode: DatePickerMode
    public let valueIso: String?
    public let minIso: String?
    public let maxIso: String?
    public let title: String?
    public let theme: MonokThemePayload?

    public init(
        presentationId: String,
        mode: DatePickerMode = .date,
        valueIso: String? = nil,
        minIso: String? = nil,
        maxIso: String? = nil,
        title: String? = nil,
        theme: MonokThemePayload? = nil
    ) {
        self.presentationId = presentationId
        self.mode = mode
        self.valueIso = valueIso
        self.minIso = minIso
        self.maxIso = maxIso
        self.title = title
        self.theme = theme
    }
}

public enum DatePickerOutcome: String, Codable, Sendable {
    case selected
    case cancelled
    case unavailable
}

public struct DatePickerParts: Equatable, Sendable {
    public let year: Int
    public let month: Int
    public let day: Int

    public init(year: Int, month: Int, day: Int) {
        self.year = year
        self.month = month
        self.day = day
    }
}

/// Shared pure-Swift ISO-8601 date validation, clamping, and contract matching Android `MonokDatePickerService`.
/// Zero React Native or uni-app UTS imports.
public final class MonokDatePickerService: @unchecked Sendable {
    public static let shared = MonokDatePickerService()

    public init() {}

    public static func daysInMonth(year: Int, month: Int) -> Int {
        switch month {
        case 2:
            return ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0) ? 29 : 28
        case 4, 6, 9, 11:
            return 30
        default:
            return 31
        }
    }

    public static func parseIsoDate(_ iso: String?) -> DatePickerParts? {
        guard let iso else { return nil }
        let trimmed = iso.trimmingCharacters(in: .whitespacesAndNewlines)
        let parts = trimmed.split(separator: "-")
        guard parts.count == 3,
              parts[0].count == 4,
              parts[1].count == 2,
              parts[2].count == 2,
              let year = Int(parts[0]),
              let month = Int(parts[1]),
              let day = Int(parts[2]),
              (1...12).contains(month),
              (1...daysInMonth(year: year, month: month)).contains(day) else {
            return nil
        }
        return DatePickerParts(year: year, month: month, day: day)
    }

    public static func formatIsoDate(year: Int, month: Int, day: Int) -> String {
        let safeMonth = min(12, max(1, month))
        let safeDay = min(daysInMonth(year: year, month: safeMonth), max(1, day))
        return String(format: "%04d-%02d-%02d", year, safeMonth, safeDay)
    }

    public static func dateFormat(for mode: DatePickerMode) -> String {
        switch mode {
        case .date:
            return "yyyy-MM-dd"
        case .time:
            return "HH:mm"
        case .datetime:
            return "yyyy-MM-dd'T'HH:mm"
        }
    }

    public static func makeFormatter(for mode: DatePickerMode, timeZone: TimeZone = .current) -> DateFormatter {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.timeZone = timeZone
        formatter.dateFormat = dateFormat(for: mode)
        return formatter
    }

    public static func formatOutput(
        date: Date,
        mode: DatePickerMode,
        minIso: String?,
        maxIso: String?,
        timeZone: TimeZone = .current
    ) -> String {
        let raw = makeFormatter(for: mode, timeZone: timeZone).string(from: date)
        if mode == .date {
            return clampIsoDate(valueIso: raw, minIso: minIso, maxIso: maxIso)
        }
        return raw
    }

    public static func clampIsoDate(valueIso: String, minIso: String?, maxIso: String?) -> String {
        var result = valueIso
        if let minParts = parseIsoDate(minIso) {
            let minStr = formatIsoDate(year: minParts.year, month: minParts.month, day: minParts.day)
            if result < minStr { result = minStr }
        }
        if let maxParts = parseIsoDate(maxIso) {
            let maxStr = formatIsoDate(year: maxParts.year, month: maxParts.month, day: maxParts.day)
            if result > maxStr { result = maxStr }
        }
        return result
    }

    public func present(
        request: DatePickerRequest,
        completion: @escaping @Sendable (_ presentationId: String, _ outcome: DatePickerOutcome, _ valueIso: String?) -> Void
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
                completion(request.presentationId, .unavailable, nil)
                return
            }

            let alert = UIAlertController(
                title: request.title,
                message: "\n\n\n\n\n\n\n\n",
                preferredStyle: .actionSheet
            )
            if let theme = request.theme {
                alert.overrideUserInterfaceStyle = theme.userInterfaceStyle
                if let tint = theme.actionUIColor {
                    alert.view.tintColor = tint
                }
            }

            let picker = UIDatePicker()
            picker.datePickerMode = request.mode == .time ? .time : (request.mode == .datetime ? .dateAndTime : .date)
            if #available(iOS 13.4, *) {
                picker.preferredDatePickerStyle = .wheels
            }
            picker.translatesAutoresizingMaskIntoConstraints = false

            let formatter = Self.makeFormatter(for: request.mode)
            if let initial = request.valueIso, let d = formatter.date(from: initial) {
                picker.date = d
            }
            if let minIso = request.minIso, let d = formatter.date(from: minIso) {
                picker.minimumDate = d
            }
            if let maxIso = request.maxIso, let d = formatter.date(from: maxIso) {
                picker.maximumDate = d
            }

            alert.view.addSubview(picker)
            NSLayoutConstraint.activate([
                picker.centerXAnchor.constraint(equalTo: alert.view.centerXAnchor),
                picker.topAnchor.constraint(equalTo: alert.view.topAnchor, constant: request.title == nil ? 12 : 40),
                picker.heightAnchor.constraint(equalToConstant: 160)
            ])

            if let popover = alert.popoverPresentationController {
                popover.sourceView = host.view
                popover.sourceRect = CGRect(x: host.view.bounds.midX, y: host.view.bounds.midY, width: 1, height: 1)
                popover.permittedArrowDirections = []
            }

            alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in
                completion(request.presentationId, .cancelled, nil)
            })
            alert.addAction(UIAlertAction(title: "Confirm", style: .default) { _ in
                let output = Self.formatOutput(
                    date: picker.date,
                    mode: request.mode,
                    minIso: request.minIso,
                    maxIso: request.maxIso
                )
                completion(request.presentationId, .selected, output)
            })
            host.present(alert, animated: true)
        }

        if Thread.isMainThread {
            showBlock()
        } else {
            DispatchQueue.main.async(execute: showBlock)
        }
        #else
        completion(request.presentationId, .unavailable, nil)
        #endif
    }
}
