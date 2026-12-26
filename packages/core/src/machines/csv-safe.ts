/**
 * Zero-DOM ES2022 RFC 4180 CSV serializer with OWASP formula-injection neutralization
 * matching Swift/Kotlin `MonokCsvEscapeService`. Prefixes a literal single quote (`'`)
 * before `=`, `+`, `-`, `@`, `\t`, `\r`, `\n`, or full-width `＝`, `＋`, `－`, `＠`
 * (never `\t`, which modern spreadsheet parsers treat as an injection vector itself).
 */

const DANGEROUS_LEAD_RE = /^[=+\-@\t\r\n\uFF1D\uFF0B\uFF0D\uFF20]/;
const NEEDS_QUOTES_RE = /[,"\r\n]/;

export interface CsvSerializeOptions {
  readonly neutralizeFormulas?: boolean;
}

export function needsCsvFormulaNeutralization(raw: string): boolean {
  return DANGEROUS_LEAD_RE.test(raw);
}

export function escapeCsvCell(
  value: string | number | boolean | null | undefined,
  options: CsvSerializeOptions = {}
): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const neutralize = options.neutralizeFormulas !== false;
  const shouldNeutralize = neutralize && DANGEROUS_LEAD_RE.test(raw);
  const neutralized = shouldNeutralize ? `'${raw}` : raw;
  if (!shouldNeutralize && !NEEDS_QUOTES_RE.test(neutralized)) {
    return neutralized;
  }
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function serializeCsvRow(
  cells: ReadonlyArray<string | number | boolean | null | undefined>,
  options: CsvSerializeOptions = {}
): string {
  return cells.map((cell) => escapeCsvCell(cell, options)).join(',');
}

export function serializeCsvTable(
  headers: ReadonlyArray<string>,
  rows: ReadonlyArray<ReadonlyArray<string | number | boolean | null | undefined>>,
  options: CsvSerializeOptions = {}
): string {
  const lines = [serializeCsvRow(headers, options)];
  for (const row of rows) {
    lines.push(serializeCsvRow(row, options));
  }
  return lines.join('\r\n');
}
