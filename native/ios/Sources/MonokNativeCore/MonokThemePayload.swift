import Foundation

#if canImport(UIKit)
import UIKit
#endif

/// Compact theme payload serialized from the active Monok UI Design Pack
/// so native OS presenters (ActionSheet, alerts, pickers) stay visually aligned.
public struct MonokThemePayload: Codable, Equatable, Sendable {
    public let mode: String
    public let isDark: Bool
    public let canvas: String
    public let surface: String
    public let fgPrimary: String
    public let fgSecondary: String
    public let actionBackground: String
    public let actionForeground: String
    public let destructive: String
    public let radiusCard: Double

    public init(
        mode: String,
        isDark: Bool,
        canvas: String,
        surface: String,
        fgPrimary: String,
        fgSecondary: String,
        actionBackground: String,
        actionForeground: String,
        destructive: String,
        radiusCard: Double
    ) {
        self.mode = mode
        self.isDark = isDark
        self.canvas = canvas
        self.surface = surface
        self.fgPrimary = fgPrimary
        self.fgSecondary = fgSecondary
        self.actionBackground = actionBackground
        self.actionForeground = actionForeground
        self.destructive = destructive
        self.radiusCard = radiusCard
    }

    public static func decode(from dictionary: [String: Any]) -> MonokThemePayload? {
        guard JSONSerialization.isValidJSONObject(dictionary),
              let data = try? JSONSerialization.data(withJSONObject: dictionary) else {
            return nil
        }
        return try? JSONDecoder().decode(MonokThemePayload.self, from: data)
    }

    public func toDictionary() -> [String: Any] {
        [
            "mode": mode,
            "isDark": isDark,
            "canvas": canvas,
            "surface": surface,
            "fgPrimary": fgPrimary,
            "fgSecondary": fgSecondary,
            "actionBackground": actionBackground,
            "actionForeground": actionForeground,
            "destructive": destructive,
            "radiusCard": radiusCard
        ]
    }
}

public extension MonokThemePayload {
    /// Parses `#RGB`, `#RRGGBB`, or `#RRGGBBAA` into normalized RGBA components in `[0, 1]`.
    static func parseHexRGBA(_ hex: String) -> (r: Double, g: Double, b: Double, a: Double)? {
        let trimmed = hex.trimmingCharacters(in: .whitespacesAndNewlines)
        let raw = trimmed.hasPrefix("#") ? String(trimmed.dropFirst()) : trimmed

        let expanded: String
        switch raw.count {
        case 3:
            expanded = raw.map { "\($0)\($0)" }.joined() + "FF"
        case 6:
            expanded = raw + "FF"
        case 8:
            expanded = raw
        default:
            return nil
        }

        var value: UInt64 = 0
        guard Scanner(string: expanded).scanHexInt64(&value) else {
            return nil
        }

        let r = Double((value & 0xFF000000) >> 24) / 255.0
        let g = Double((value & 0x00FF0000) >> 16) / 255.0
        let b = Double((value & 0x0000FF00) >> 8) / 255.0
        let a = Double(value & 0x000000FF) / 255.0
        return (r, g, b, a)
    }
}

#if canImport(UIKit)
public extension UIColor {
    convenience init?(monokHex: String) {
        guard let rgba = MonokThemePayload.parseHexRGBA(monokHex) else {
            return nil
        }
        self.init(
            red: CGFloat(rgba.r),
            green: CGFloat(rgba.g),
            blue: CGFloat(rgba.b),
            alpha: CGFloat(rgba.a)
        )
    }
}

public extension MonokThemePayload {
    var userInterfaceStyle: UIUserInterfaceStyle {
        isDark ? .dark : .light
    }

    var actionUIColor: UIColor? {
        UIColor(monokHex: actionBackground)
    }

    var surfaceUIColor: UIColor? {
        UIColor(monokHex: surface)
    }

    var destructiveUIColor: UIColor? {
        UIColor(monokHex: destructive)
    }
}
#endif
