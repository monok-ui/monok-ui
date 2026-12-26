import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_ORIGIN_TRUST_BADGE_TAG = 'mk-wc-origin-trust-badge';

export type MonokOriginTrustState = 'invalid' | 'trusted' | 'untrusted' | 'https' | 'http';

export interface MonokSafeOrigin {
  readonly scheme: 'http' | 'https';
  readonly host: string;
  readonly port: number | null;
  readonly canonical: string;
}

const ORIGIN_RE = /^(https?):\/\/(\[[0-9a-fA-F:]+\]|[a-zA-Z0-9.-]+)(?::(\d{1,5}))?$/i;
const PORT_RE = /^[1-9]\d{0,4}$/;
const LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const IPV6_GROUP_RE = /^[0-9a-f]{1,4}$/i;

function isValidIpv6Literal(inner: string): boolean {
  if (!inner) return false;
  const dblIdx = inner.indexOf('::');
  if (dblIdx !== -1) {
    // At most one '::' compression marker is permitted in RFC 4291.
    if (inner.indexOf('::', dblIdx + 1) !== -1) return false;
    const leftRaw = inner.slice(0, dblIdx);
    const rightRaw = inner.slice(dblIdx + 2);
    const left = leftRaw ? leftRaw.split(':') : [];
    const right = rightRaw ? rightRaw.split(':') : [];
    if (left.length + right.length >= 8) return false;
    return left.every((g) => IPV6_GROUP_RE.test(g)) && right.every((g) => IPV6_GROUP_RE.test(g));
  }
  const groups = inner.split(':');
  return groups.length === 8 && groups.every((g) => IPV6_GROUP_RE.test(g));
}

function isValidHost(host: string): boolean {
  if (!host) return false;
  if (host.startsWith('[') && host.endsWith(']')) {
    return isValidIpv6Literal(host.slice(1, -1));
  }
  if (host.length > 253 || host.startsWith('.') || host.endsWith('.') || host.includes('..')) {
    return false;
  }
  const labels = host.split('.');
  if (!labels.every((label) => LABEL_RE.test(label))) return false;
  // Reject out-of-range all-numeric IPv4-shaped literals such as 999.999.999.999.
  if (labels.length === 4 && labels.every((label) => /^\d+$/.test(label))) {
    return labels.every((label) => {
      if (label.length > 1 && label.startsWith('0')) return false;
      const n = Number(label);
      return n >= 0 && n <= 255;
    });
  }
  return true;
}

/**
 * W3C/WHATWG `Origin` triple parser with strict IPv6 validation, trailing-dot rejection,
 * leading-zero port rejection, default-port normalization (`http:80`, `https:443`), and
 * opaque `null` / credential / path / query / fragment rejection.
 */
export function parseMonokSafeOrigin(raw: string | null | undefined): MonokSafeOrigin | null {
  if (typeof raw !== 'string') return null;
  if (/[\x00-\x08\x0a-\x1f\x7f]/.test(raw)) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return null;
  const match = ORIGIN_RE.exec(trimmed);
  if (!match) return null;

  const scheme = match[1]!.toLowerCase() as 'http' | 'https';
  const host = match[2]!.toLowerCase();
  if (!isValidHost(host)) return null;

  let port: number | null = null;
  if (match[3] !== undefined) {
    if (!PORT_RE.test(match[3])) return null;
    const parsedPort = Number(match[3]);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) return null;
    const isDefault =
      (scheme === 'http' && parsedPort === 80) || (scheme === 'https' && parsedPort === 443);
    port = isDefault ? null : parsedPort;
  }

  const canonical = port === null ? `${scheme}://${host}` : `${scheme}://${host}:${port}`;
  return { scheme, host, port, canonical };
}

/**
 * Exact `(scheme, host, port)` allowlist matcher blocking prefix spoofs and opaque `null` origins.
 */
export function isMonokAllowedOrigin(
  candidate: string | null | undefined,
  allowlist: readonly string[]
): boolean {
  const parsed = parseMonokSafeOrigin(candidate);
  if (!parsed) return false;
  for (const entry of allowlist) {
    const allowed = parseMonokSafeOrigin(entry);
    if (allowed && allowed.canonical === parsed.canonical) {
      return true;
    }
  }
  return false;
}

/**
 * Tier-2 non-destructive Light DOM Web Component enhancer for `<mk-wc-origin-trust-badge>`.
 * Attributes:
 * - `origin`: candidate HTTP/HTTPS origin string
 * - `allowlist`: optional comma-separated list of trusted origins
 */
export class MonokOriginTrustBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['origin', 'allowlist'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoOrigin: string | null = null;
  private lastAutoStatus: string | null = null;
  private lastAutoHost: string | null = null;

  get origin(): string {
    return this.getAttribute('origin') ?? '';
  }

  set origin(next: string) {
    this.setAttribute('origin', next);
  }

  get allowlist(): string {
    return this.getAttribute('allowlist') ?? '';
  }

  set allowlist(next: string) {
    this.setAttribute('allowlist', next);
  }

  get isAllowed(): boolean {
    return this.computeState().allowed;
  }

  get canonical(): string | null {
    return this.computeState().parsed?.canonical ?? null;
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private getAllowlist(): string[] {
    const raw = this.allowlist.trim();
    if (!raw) return [];
    return raw
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean);
  }

  private computeState(): {
    parsed: MonokSafeOrigin | null;
    allowed: boolean;
    state: MonokOriginTrustState;
    displayOrigin: string;
    statusText: string;
  } {
    const parsed = parseMonokSafeOrigin(this.origin);
    const list = this.getAllowlist();
    if (!parsed) {
      return {
        parsed: null,
        allowed: false,
        state: 'invalid',
        displayOrigin: 'Invalid origin',
        statusText: 'Blocked',
      };
    }
    if (list.length === 0) {
      return {
        parsed,
        allowed: true,
        state: parsed.scheme,
        displayOrigin: parsed.canonical,
        statusText: parsed.scheme === 'https' ? 'HTTPS' : 'HTTP',
      };
    }
    const allowed = isMonokAllowedOrigin(this.origin, list);
    return {
      parsed,
      allowed,
      state: allowed ? 'trusted' : 'untrusted',
      displayOrigin: parsed.canonical,
      statusText: allowed ? 'Trusted' : 'Untrusted',
    };
  }

  private getPart(part: string): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return candidate && candidate.closest(MONOK_ORIGIN_TRUST_BADGE_TAG) === this
      ? candidate
      : null;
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
    this.setAttribute('data-scope', 'origin-trust-badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }

    const info = this.computeState();
    this.setAttribute('data-valid', String(info.parsed !== null));
    this.setAttribute('data-allowed', String(info.allowed));
    this.setAttribute('data-state', info.state);
    if (info.parsed) {
      this.setAttribute('data-scheme', info.parsed.scheme);
    } else {
      this.removeAttribute('data-scheme');
    }

    const ariaText = `${info.displayOrigin} · ${info.statusText}`;
    this.lastAutoAriaLabel = this.setAutoAttr('aria-label', ariaText, this.lastAutoAriaLabel);
    this.lastAutoTitle = this.setAutoAttr('title', ariaText, this.lastAutoTitle);

    const originPart = this.getPart('origin');
    const statusPart = this.getPart('status');
    if (originPart || statusPart) {
      this.lastAutoOrigin = this.writeAutoPart(originPart, info.displayOrigin, this.lastAutoOrigin);
      this.lastAutoStatus = this.writeAutoPart(statusPart, info.statusText, this.lastAutoStatus);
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

export function registerMonokOriginTrustBadge(): boolean {
  return defineCustomElementOnce(MONOK_ORIGIN_TRUST_BADGE_TAG, MonokOriginTrustBadgeElement);
}
