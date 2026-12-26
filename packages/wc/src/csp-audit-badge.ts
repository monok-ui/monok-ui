import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_CSP_AUDIT_BADGE_TAG = 'mk-wc-csp-audit-badge';

export type MonokCspAuditState = 'safe' | 'unsafe';

export interface MonokCspDirective {
  readonly name: string;
  readonly values: readonly string[];
}

export interface MonokCspAuditFinding {
  readonly code:
    | 'unsafe-inline-script'
    | 'unsafe-eval-script'
    | 'wildcard-script'
    | 'data-script'
    | 'duplicate-directive'
    | 'missing-default-src';
  readonly directive: string;
}

export interface MonokCspAuditReport {
  readonly directives: readonly MonokCspDirective[];
  readonly findings: readonly MonokCspAuditFinding[];
  readonly isStrictSafe: boolean;
}

const DIRECTIVE_NAME_RE = /^[a-z0-9-]+$/i;

function hasUnsafeHeaderControlChars(value: string): boolean {
  // Reject CRLF, NUL, DEL, and all C0 controls except HTAB (\t) per RFC 9110 §5.5.
  return /[\x00-\x08\x0a-\x1f\x7f]/.test(value);
}

function trimHttpOws(value: string): string {
  let start = 0;
  let end = value.length;
  while (start < end && (value[start] === ' ' || value[start] === '\t')) start += 1;
  while (end > start && (value[end - 1] === ' ' || value[end - 1] === '\t')) end -= 1;
  return value.slice(start, end);
}

/**
 * W3C CSP Level 3 directive parser.
 * Rejects CRLF/NUL/DEL/C0 control characters and preserves the first directive on duplicates (§2.2.1).
 */
export function parseMonokCspPolicy(header: string | null | undefined): MonokCspDirective[] {
  if (typeof header !== 'string' || hasUnsafeHeaderControlChars(header)) return [];
  const seen = new Set<string>();
  const out: MonokCspDirective[] = [];
  for (const part of header.split(';')) {
    const trimmed = trimHttpOws(part);
    if (!trimmed) continue;
    const tokens = trimmed.split(/[ \t]+/);
    const name = (tokens[0] ?? '').toLowerCase();
    if (!DIRECTIVE_NAME_RE.test(name)) continue;
    if (seen.has(name)) continue;
    seen.add(name);
    out.push({ name, values: tokens.slice(1) });
  }
  return out;
}

/**
 * W3C CSP Level 3 security auditor.
 * Inspects `script-src` (falling back to `default-src`) as well as `script-src-elem` and
 * `script-src-attr` when present, flagging `'unsafe-inline'`, `'unsafe-eval'`, wildcard `*`,
 * `data:`, duplicate directives, and missing `default-src`.
 */
export function auditMonokCspPolicy(header: string | null | undefined): MonokCspAuditReport {
  if (typeof header !== 'string' || hasUnsafeHeaderControlChars(header)) {
    return {
      directives: [],
      findings: [{ code: 'missing-default-src', directive: 'default-src' }],
      isStrictSafe: false,
    };
  }

  const findings: MonokCspAuditFinding[] = [];
  const seen = new Set<string>();
  const directives: MonokCspDirective[] = [];
  for (const part of header.split(';')) {
    const trimmed = trimHttpOws(part);
    if (!trimmed) continue;
    const tokens = trimmed.split(/[ \t]+/);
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
    if (lower.some((v) => v === 'data:' || v.startsWith('data:'))) {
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

/**
 * Tier-2 non-destructive Light DOM Web Component enhancer for `<mk-wc-csp-audit-badge>`.
 * Attributes:
 * - `policy`: raw W3C CSP Level 3 header value
 */
export class MonokCspAuditBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['policy'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoStatus: string | null = null;
  private lastAutoSummary: string | null = null;
  private lastAutoHost: string | null = null;

  get policy(): string {
    return this.getAttribute('policy') ?? '';
  }

  set policy(next: string) {
    this.setAttribute('policy', next);
  }

  get isStrictSafe(): boolean {
    return auditMonokCspPolicy(this.policy).isStrictSafe;
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private getPart(part: string): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return candidate && candidate.closest(MONOK_CSP_AUDIT_BADGE_TAG) === this ? candidate : null;
  }

  private setAutoAttr(
    name: 'aria-label' | 'title',
    nextValue: string,
    lastValue: string | null
  ): string | null {
    if (!this.hasAttribute(name) || this.getAttribute(name) === lastValue) {
      this.setAttribute(name, nextValue);
      return nextValue;
    }
    return lastValue;
  }

  private writeAutoPart(
    target: HTMLElement | null,
    display: string,
    lastValue: string | null
  ): string | null {
    if (!target) return lastValue;
    if (
      target.children.length === 0 &&
      (target.textContent === '' || target.textContent === lastValue)
    ) {
      target.textContent = display;
      return display;
    }
    return lastValue;
  }

  private syncState(): void {
    this.setAttribute('data-scope', 'csp-audit-badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }

    const report = auditMonokCspPolicy(this.policy);
    const state: MonokCspAuditState = report.isStrictSafe ? 'safe' : 'unsafe';
    this.setAttribute('data-state', state);
    this.setAttribute('data-safe', String(report.isStrictSafe));
    this.setAttribute('data-finding-count', String(report.findings.length));
    this.setAttribute('data-directive-count', String(report.directives.length));

    const statusText = report.isStrictSafe
      ? 'Strict CSP'
      : `${report.findings.length} ${report.findings.length === 1 ? 'finding' : 'findings'}`;
    const summaryText =
      report.directives.length > 0 ? `${report.directives.length} dirs` : '';
    const ariaText = summaryText ? `${statusText} · ${summaryText}` : statusText;

    this.lastAutoAriaLabel = this.setAutoAttr('aria-label', ariaText, this.lastAutoAriaLabel);
    this.lastAutoTitle = this.setAutoAttr('title', ariaText, this.lastAutoTitle);

    const statusPart = this.getPart('status');
    const summaryPart = this.getPart('summary');
    if (statusPart || summaryPart) {
      this.lastAutoStatus = this.writeAutoPart(statusPart, statusText, this.lastAutoStatus);
      if (summaryPart) {
        this.lastAutoSummary = this.writeAutoPart(summaryPart, summaryText, this.lastAutoSummary);
        summaryPart.hidden = !summaryText;
      }
      return;
    }

    if (
      this.children.length === 0 &&
      (this.textContent === '' || this.textContent === this.lastAutoHost)
    ) {
      this.textContent = ariaText;
      this.lastAutoHost = ariaText;
    }
  }
}

export function registerMonokCspAuditBadge(): boolean {
  return defineCustomElementOnce(MONOK_CSP_AUDIT_BADGE_TAG, MonokCspAuditBadgeElement);
}
