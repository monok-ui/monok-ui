/**
 * Zero-DOM ES2022 W3C CSP Level 3 directive parser & security auditor.
 * Rejects CRLF/NUL control characters, preserves first directive on duplicates (per CSP spec),
 * and flags `'unsafe-inline'`, `'unsafe-eval'`, wildcard `*`, and `data:` script sources.
 */

export interface CspDirective {
  readonly name: string;
  readonly values: readonly string[];
}

export interface CspAuditFinding {
  readonly code:
    | 'unsafe-inline-script'
    | 'unsafe-eval-script'
    | 'wildcard-script'
    | 'data-script'
    | 'duplicate-directive'
    | 'missing-default-src';
  readonly directive: string;
}

export interface CspAuditReport {
  readonly directives: readonly CspDirective[];
  readonly findings: readonly CspAuditFinding[];
  readonly isStrictSafe: boolean;
}

const DIRECTIVE_NAME_RE = /^[a-z0-9-]+$/i;

export function parseCspPolicy(header: string | null | undefined): CspDirective[] {
  if (typeof header !== 'string') return [];
  if (/[\r\n\0\x7f]/.test(header)) return [];
  const rawParts = header.split(';');
  const seen = new Set<string>();
  const out: CspDirective[] = [];
  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const tokens = trimmed.split(/\s+/);
    const name = (tokens[0] ?? '').toLowerCase();
    if (!DIRECTIVE_NAME_RE.test(name)) continue;
    // Per W3C CSP Level 3 §2.2.1, duplicate directive names are ignored after the first occurrence.
    if (seen.has(name)) continue;
    seen.add(name);
    out.push({ name, values: tokens.slice(1) });
  }
  return out;
}

export function auditCspPolicy(header: string | null | undefined): CspAuditReport {
  if (typeof header !== 'string' || /[\r\n\0\x7f]/.test(header)) {
    return { directives: [], findings: [{ code: 'missing-default-src', directive: 'default-src' }], isStrictSafe: false };
  }
  const findings: CspAuditFinding[] = [];
  const seen = new Set<string>();
  const directives: CspDirective[] = [];
  for (const part of header.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const tokens = trimmed.split(/\s+/);
    const name = (tokens[0] ?? '').toLowerCase();
    if (!DIRECTIVE_NAME_RE.test(name)) continue;
    if (seen.has(name)) {
      findings.push({ code: 'duplicate-directive', directive: name });
      continue;
    }
    seen.add(name);
    directives.push({ name, values: tokens.slice(1) });
  }

  const byName = new Map(directives.map((d) => [d.name, d.values]));
  const scriptValues = byName.get('script-src') ?? byName.get('default-src');
  if (!byName.has('default-src')) {
    findings.push({ code: 'missing-default-src', directive: 'default-src' });
  }
  if (scriptValues) {
    const lower = scriptValues.map((v) => v.toLowerCase());
    const targetDir = byName.has('script-src') ? 'script-src' : 'default-src';
    if (lower.includes("'unsafe-inline'")) {
      findings.push({ code: 'unsafe-inline-script', directive: targetDir });
    }
    if (lower.includes("'unsafe-eval'")) {
      findings.push({ code: 'unsafe-eval-script', directive: targetDir });
    }
    if (lower.includes('*')) {
      findings.push({ code: 'wildcard-script', directive: targetDir });
    }
    if (lower.includes('data:')) {
      findings.push({ code: 'data-script', directive: targetDir });
    }
  }

  return { directives, findings, isStrictSafe: findings.length === 0 };
}
