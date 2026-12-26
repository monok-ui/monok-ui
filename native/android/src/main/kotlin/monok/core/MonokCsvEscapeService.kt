package monok.core

/**
 * Pure JVM-testable RFC 4180 CSV cell/row serializer with OWASP formula-injection neutralization
 * mirroring iOS `MonokCsvEscapeService`. Neutralizes ASCII `= + - @ \t \r \n` plus full-width
 * Unicode `＝ ＋ － ＠` with a leading single quote (never tab). Zero AndroidX, RN, or UTS imports.
 */
object MonokCsvEscapeService {
    private val dangerousLeads = setOf(
        '=', '+', '-', '@', '\t', '\r', '\n',
        '\uFF1D', '\uFF0B', '\uFF0D', '\uFF20'
    )

    fun needsFormulaNeutralization(raw: String): Boolean {
        return raw.isNotEmpty() && raw[0] in dangerousLeads
    }

    fun escapeCell(raw: String, neutralizeFormulas: Boolean = true): String {
        val shouldNeutralize = neutralizeFormulas && needsFormulaNeutralization(raw)
        val neutralized = if (shouldNeutralize) "'$raw" else raw
        val needsQuotes = shouldNeutralize || neutralized.any { ch ->
            ch == ',' || ch == '"' || ch == '\r' || ch == '\n'
        }
        if (!needsQuotes) return neutralized
        return "\"" + neutralized.replace("\"", "\"\"") + "\""
    }

    fun serializeRow(cells: List<String>, neutralizeFormulas: Boolean = true): String {
        return cells.joinToString(",") { escapeCell(it, neutralizeFormulas) }
    }
}
