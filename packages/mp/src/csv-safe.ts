/**
 * Pure zero-DOM ES2022 RFC 4180 CSV serializer with OWASP formula-injection
 * neutralization for uni-app and WeChat Mini-Program runtimes, matching
 * `@monok-ui/core` and `MonokCsvEscapeService`.
 * Prefixes a literal single quote (`'`) before ASCII `=`, `+`, `-`, `@`, `\t`,
 * `\r`, `\n`, or full-width `＝`, `＋`, `－`, `＠`.
 */

const DANGEROUS_LEAD_RE = /^[=+\-@\t\r\n\uFF1D\uFF0B\uFF0D\uFF20]/;
const NEEDS_QUOTES_RE = /[,"\r\n]/;

export interface MpCsvSerializeOptions {
  readonly neutralizeFormulas?: boolean;
}

export function escapeMpCsvCell(
  value: string | number | boolean | null | undefined,
  options: MpCsvSerializeOptions = {}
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

export function serializeMpCsvRow(
  cells: ReadonlyArray<string | number | boolean | null | undefined>,
  options: MpCsvSerializeOptions = {}
): string {
  return cells.map((cell) => escapeMpCsvCell(cell, options)).join(',');
}
