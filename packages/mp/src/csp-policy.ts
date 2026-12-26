/**
 * Pure zero-DOM ES2022 W3C CSP Level 3 directive parser & security auditor
 * matching `packages/core/src/machines/csp-policy.ts` for uni-app & WeChat Mini-Programs.
 * Zero DOM globals and zero `@monok-ui/core` runtime imports.
 */

export interface MpCspDirective {
  readonly name: string;
  readonly values: readonly string[];
}

export interface MpCspAuditFinding {
  readonly code:
    | 'unsafe-inline-script'
    | 'unsafe-eval-script'
    | 'wildcard-script'
    | 'data-script'
    | 'duplicate-directive'
    | 'missing-default-src';
  readonly directive: string;
}

export interface MpCspAuditReport {
  readonly directives: readonly MpCspDirective[];
  readonly findings: readonly MpCspAuditFinding[];
  readonly isStrictSafe: boolean;
}

const DIRECTIVE_NAME_RE = /^[a-z0-9-]+$/i;

function hasUnsafeHeaderControlChars(value: string): boolean {
  // Reject CRLF, NUL, DEL, and all C0 controls except HTAB (\t) per RFC 9110 §5.5.
  return /[\x00-\x08\x0a-\x1f\x7f]/.test(value);
}

export function parseMpCspPolicy(header: string | null | undefined): MpCspDirective[] {
  if (typeof header !== 'string') return [];
  if (hasUnsafeHeaderControlChars(header)) return [];
  const rawParts = header.split(';');
  const seen = new Set<string>();
  const out: MpCspDirective[] = [];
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

export function auditMpCspPolicy(header: string | null | undefined): MpCspAuditReport {
  if (typeof header !== 'string' || hasUnsafeHeaderControlChars(header)) {
    return {
      directives: [],
      findings: [{ code: 'missing-default-src', directive: 'default-src' }],
      isStrictSafe: false,
    };
  }
  const findings: MpCspAuditFinding[] = [];
  const seen = new Set<string>();
  const directives: MpCspDirective[] = [];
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
  if (!byName.has('default-src')) {
    findings.push({ code: 'missing-default-src', directive: 'default-src' });
  }

  const auditScriptDirective = (directiveName: string, values: readonly string[]) => {
    const lower = values.map((v) => v.toLowerCase());
    if (lower.includes("'unsafe-inline'")) {
      findings.push({ code: 'unsafe-inline-script', directive: directiveName });
    }
    if (lower.includes("'unsafe-eval'")) {
      findings.push({ code: 'unsafe-eval-script', directive: directiveName });
    }
    if (lower.includes('*')) {
      findings.push({ code: 'wildcard-script', directive: directiveName });
    }
    if (lower.includes('data:')) {
      findings.push({ code: 'data-script', directive: directiveName });
    }
  };

  if (byName.has('script-src')) {
    auditScriptDirective('script-src', byName.get('script-src')!);
  } else if (byName.has('default-src')) {
    auditScriptDirective('default-src', byName.get('default-src')!);
  }
  if (byName.has('script-src-elem')) {
    auditScriptDirective('script-src-elem', byName.get('script-src-elem')!);
  }
  if (byName.has('script-src-attr')) {
    auditScriptDirective('script-src-attr', byName.get('script-src-attr')!);
  }

  return { directives, findings, isStrictSafe: findings.length === 0 };
}
