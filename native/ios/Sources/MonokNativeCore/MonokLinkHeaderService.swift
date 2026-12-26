import Foundation

public struct MonokWebLink: Equatable, Sendable {
    public let url: String
    public let rel: String
    public let title: String?

    public init(url: String, rel: String, title: String?) {
        self.url = url
        self.rel = rel
        self.title = title
    }
}

/// Pure Foundation RFC 8288 HTTP `Link:` Web Linking parser (#46).
/// Quote-aware splitting handles commas inside `title="a, b"`, blocks unsafe schemes and CRLF.
public final class MonokLinkHeaderService: Sendable {
    public static let shared = MonokLinkHeaderService()

    public init() {}

    private static func splitQuoteAware(_ s: String, delimiter: Character) -> [String] {
        var out: [String] = []
        var buf = ""
        var inQuotes = false
        var escaped = false
        for ch in s {
            if escaped {
                buf.append(ch)
                escaped = false
                continue
            }
            if ch == "\\" && inQuotes {
                buf.append(ch)
                escaped = true
                continue
            }
            if ch == "\"" { inQuotes.toggle() }
            if ch == delimiter && !inQuotes {
                out.append(buf)
                buf = ""
            } else {
                buf.append(ch)
            }
        }
        out.append(buf)
        return out
    }

    private static func unquote(_ raw: String) -> String {
        let s = raw.trimmingCharacters(in: .whitespaces)
        if s.count >= 2, s.hasPrefix("\""), s.hasSuffix("\"") {
            return String(s.dropFirst().dropLast())
                .replacingOccurrences(of: "\\\"", with: "\"")
                .replacingOccurrences(of: "\\\\", with: "\\")
        }
        return s
    }

    private static func isBlockedUrl(_ url: String) -> Bool {
        let lower = url.lowercased()
        return lower.hasPrefix("javascript:") || lower.hasPrefix("data:") || lower.hasPrefix("vbscript:")
    }

    public static func parse(_ header: String) -> [MonokWebLink] {
        if header.utf8.contains(where: { $0 == 0x0d || $0 == 0x0a || $0 == 0x00 || $0 == 0x7f }) {
            return []
        }
        var results: [MonokWebLink] = []
        for rawEntry in splitQuoteAware(header, delimiter: ",") {
            let entry = rawEntry.trimmingCharacters(in: .whitespaces)
            guard !entry.isEmpty else { continue }
            let sections = splitQuoteAware(entry, delimiter: ";")
            let urlPart = sections[0].trimmingCharacters(in: .whitespaces)
            guard urlPart.hasPrefix("<"), urlPart.hasSuffix(">") else { continue }
            let url = String(urlPart.dropFirst().dropLast()).trimmingCharacters(in: .whitespaces)
            guard !url.isEmpty, !isBlockedUrl(url) else { continue }
            var rel = ""
            var title: String? = nil
            for sec in sections.dropFirst() {
                let seg = sec.trimmingCharacters(in: .whitespaces)
                guard let eq = seg.firstIndex(of: "=") else { continue }
                let key = seg[..<eq].trimmingCharacters(in: .whitespaces).lowercased()
                let val = unquote(String(seg[seg.index(after: eq)...]))
                if key == "rel" { rel = val.lowercased() }
                else if key == "title", !val.isEmpty { title = val }
            }
            guard !rel.isEmpty else { continue }
            for singleRel in rel.split(whereSeparator: { $0 == " " || $0 == "\t" }) {
                results.append(MonokWebLink(url: url, rel: String(singleRel), title: title))
            }
        }
        return results
    }

    public static func nextPageUrl(_ header: String) -> String? {
        return parse(header).first(where: { $0.rel == "next" })?.url
    }
}
