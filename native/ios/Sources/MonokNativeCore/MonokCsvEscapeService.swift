import Foundation

/// Pure Foundation RFC 4180 CSV cell/row serializer with OWASP formula-injection neutralization
/// (leading `=`, `+`, `-`, `@`, `\t`, `\r`, `\n`, and full-width `＝`, `＋`, `－`, `＠`).
/// Zero third-party SDK, RN, or UTS imports.
public final class MonokCsvEscapeService: Sendable {
    public static let shared = MonokCsvEscapeService()

    private static let dangerousLeadScalars: Set<UnicodeScalar> = [
        "=", "+", "-", "@", "\t", "\r", "\n",
        "\u{FF1D}", "\u{FF0B}", "\u{FF0D}", "\u{FF20}"
    ]

    public init() {}

    public static func needsFormulaNeutralization(_ raw: String) -> Bool {
        guard let first = raw.unicodeScalars.first else { return false }
        return dangerousLeadScalars.contains(first)
    }

    public static func escapeCell(_ raw: String, neutralizeFormulas: Bool = true) -> String {
        let shouldNeutralize = neutralizeFormulas && needsFormulaNeutralization(raw)
        let neutralized = shouldNeutralize ? ("'" + raw) : raw
        let needsQuotes = shouldNeutralize || neutralized.contains { ch in
            ch == "," || ch == "\"" || ch == "\r" || ch == "\n"
        }
        if !needsQuotes { return neutralized }
        return "\"" + neutralized.replacingOccurrences(of: "\"", with: "\"\"") + "\""
    }

    public static func serializeRow(_ cells: [String], neutralizeFormulas: Bool = true) -> String {
        cells.map { escapeCell($0, neutralizeFormulas: neutralizeFormulas) }.joined(separator: ",")
    }
}
