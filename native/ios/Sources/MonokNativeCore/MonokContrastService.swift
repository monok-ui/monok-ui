import Foundation

public struct ContrastReport: Codable, Equatable, Sendable {
    public let ratio: Double
    public let meetsAA: Bool
    public let meetsAALarge: Bool
    public let meetsAAA: Bool
}

/// Pure Foundation WCAG 2.1 luminance & contrast ratio calculator using the exact `0.04045`
/// sRGB linearization threshold. Zero third-party SDK, RN, or UTS imports.
public final class MonokContrastService: Sendable {
    public static let shared = MonokContrastService()

    public init() {}

    public static func relativeLuminance(hex: String) -> Double? {
        guard let rgba = parseMonokHex(hex) else { return nil }
        func channel(_ c: Double) -> Double {
            return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4)
        }
        return 0.2126 * channel(rgba.r) + 0.7152 * channel(rgba.g) + 0.0722 * channel(rgba.b)
    }

    public static func contrastRatio(fgHex: String, bgHex: String) -> ContrastReport? {
        guard let l1 = relativeLuminance(hex: fgHex), let l2 = relativeLuminance(hex: bgHex) else {
            return nil
        }
        let ratio = (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)
        let rounded = (ratio * 100.0).rounded() / 100.0
        return ContrastReport(
            ratio: rounded,
            meetsAA: ratio >= 4.5,
            meetsAALarge: ratio >= 3.0,
            meetsAAA: ratio >= 7.0
        )
    }

    public static func pickReadableInk(bgHex: String, lightHex: String = "#FFFFFF", darkHex: String = "#10131A") -> String {
        let lightRatio = contrastRatio(fgHex: lightHex, bgHex: bgHex)?.ratio ?? 0
        let darkRatio = contrastRatio(fgHex: darkHex, bgHex: bgHex)?.ratio ?? 0
        return lightRatio >= darkRatio ? lightHex : darkHex
    }

    private static func parseMonokHex(_ raw: String) -> (r: Double, g: Double, b: Double)? {
        var s = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.hasPrefix("#") { s.removeFirst() }
        if s.count == 3 {
            s = s.map { "\($0)\($0)" }.joined()
        }
        guard s.count == 6 || s.count == 8, let val = UInt64(s, radix: 16) else { return nil }
        let rgb = s.count == 8 ? val >> 8 : val
        return (
            Double((rgb >> 16) & 0xff) / 255.0,
            Double((rgb >> 8) & 0xff) / 255.0,
            Double(rgb & 0xff) / 255.0
        )
    }
}
