import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_ETAG_STATUS_PILL_TAG = 'mk-wc-etag-status-pill';

export type MonokETagStatusState = 'invalid' | 'match' | 'stale' | 'weak' | 'strong';

export interface MonokParsedETag {
  readonly opaqueTag: string;
  readonly isWeak: boolean;
}

/**
 * RFC 9110 Section 8.8.3 ETag parser:
 * - Case-sensitive `W/` weak indicator with no surrounding whitespace.
 * - Quoted opaque-tag; rejects `"`, `\`, SP (`0x20`), C0 controls, DEL (`0x7f`), and `> 0xff`.
 */
export function parseMonokETag(raw: string): MonokParsedETag | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let isWeak = false;
  let slice = trimmed;
  if (slice.startsWith('W/')) {
    isWeak = true;
    slice = slice.slice(2);
  }
  if (slice.length < 2 || !slice.startsWith('"') || !slice.endsWith('"')) return null;
  const inner = slice.slice(1, -1);
  for (let i = 0; i < inner.length; i += 1) {
    const code = inner.charCodeAt(i);
    if (code === 0x22 || code === 0x5c || code < 0x21 || code === 0x7f || code > 0xff) {
      return null;
    }
  }
  return { opaqueTag: inner, isWeak };
}

/**
 * Quote-aware RFC 9110 list splitter for `If-None-Match` so commas inside quoted
 * opaque tags (e.g. `"a,b", "c"`) are preserved intact.
 */
export function splitMonokIfNoneMatchList(header: string): string[] {
  const result: string[] = [];
  let inQuotes = false;
  let start = 0;
  for (let i = 0; i < header.length; i += 1) {
    const ch = header[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(header.slice(start, i));
      start = i + 1;
    }
  }
  result.push(header.slice(start));
  return result.map((part) => part.trim()).filter(Boolean);
}

/** RFC 9110 Section 8.8.3.2 weak comparison (ignores `W/` prefix). */
export function matchesMonokETagWeak(a: string, b: string): boolean {
  const pa = parseMonokETag(a);
  const pb = parseMonokETag(b);
  if (!pa || !pb) return false;
  return pa.opaqueTag === pb.opaqueTag;
}

/**
 * RFC 9110 Section 13.1.2 `If-None-Match` weak matcher with quote-aware comma splitting.
 */
export function matchesMonokIfNoneMatch(header: string, currentETag: string): boolean {
  if (typeof header !== 'string' || typeof currentETag !== 'string') return false;
  const h = header.trim();
  if (!h) return false;
  const current = parseMonokETag(currentETag);
  if (!current) return false;
  if (h === '*') return true;
  return splitMonokIfNoneMatchList(h).some((part) => {
    const candidate = parseMonokETag(part);
    return candidate !== null && candidate.opaqueTag === current.opaqueTag;
  });
}

/**
 * Tier-2 non-destructive Light DOM Web Component enhancer for `<mk-wc-etag-status-pill>`.
 * Attributes:
 * - `etag`: RFC 9110 strong or weak entity-tag (`"v1"` or `W/"v1"`)
 * - `if-none-match`: optional RFC 9110 `If-None-Match` header value (comma list or `*`)
 */
export class MonokETagStatusPillElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['etag', 'if-none-match'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoTag: string | null = null;
  private lastAutoStatus: string | null = null;
  private lastAutoHost: string | null = null;

  get etag(): string {
    return this.getAttribute('etag') ?? '';
  }

  set etag(next: string) {
    this.setAttribute('etag', next);
  }

  get ifNoneMatch(): string {
    return this.getAttribute('if-none-match') ?? '';
  }

  set ifNoneMatch(next: string) {
    this.setAttribute('if-none-match', next);
  }

  get statusState(): MonokETagStatusState {
    return this.computeState().state;
  }

  get matched(): boolean | null {
    return this.computeState().matched;
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private computeState(): {
    parsed: MonokParsedETag | null;
    matched: boolean | null;
    state: MonokETagStatusState;
    displayTag: string;
    statusText: string;
  } {
    const parsed = parseMonokETag(this.etag);
    const inm = this.ifNoneMatch.trim();
    const matched = inm ? (parsed ? matchesMonokIfNoneMatch(inm, this.etag) : false) : null;

    if (!parsed) {
      return { parsed: null, matched, state: 'invalid', displayTag: 'Invalid ETag', statusText: '' };
    }
    const displayTag = parsed.isWeak ? `W/"${parsed.opaqueTag}"` : `"${parsed.opaqueTag}"`;
    if (matched === true) {
      return { parsed, matched: true, state: 'match', displayTag, statusText: '304 Match' };
    }
    if (matched === false) {
      return { parsed, matched: false, state: 'stale', displayTag, statusText: '200 Stale' };
    }
    return {
      parsed,
      matched: null,
      state: parsed.isWeak ? 'weak' : 'strong',
      displayTag,
      statusText: parsed.isWeak ? 'Weak' : 'Strong',
    };
  }

  private getPart(part: string): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return candidate && candidate.closest(MONOK_ETAG_STATUS_PILL_TAG) === this ? candidate : null;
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
    this.setAttribute('data-scope', 'etag-status-pill');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }

    const info = this.computeState();
    this.setAttribute('data-valid', String(info.parsed !== null));
    this.setAttribute('data-weak', String(Boolean(info.parsed?.isWeak)));
    this.setAttribute('data-state', info.state);
    if (info.matched === null) {
      this.removeAttribute('data-matched');
    } else {
      this.setAttribute('data-matched', String(info.matched));
    }

    const ariaText = info.statusText ? `${info.displayTag} · ${info.statusText}` : info.displayTag;
    this.lastAutoAriaLabel = this.setAutoAttr('aria-label', ariaText, this.lastAutoAriaLabel);
    this.lastAutoTitle = this.setAutoAttr('title', ariaText, this.lastAutoTitle);

    const tagPart = this.getPart('tag');
    const statusPart = this.getPart('status');
    if (tagPart || statusPart) {
      this.lastAutoTag = this.writeAutoPart(tagPart, info.displayTag, this.lastAutoTag);
      if (statusPart) {
        this.lastAutoStatus = this.writeAutoPart(statusPart, info.statusText, this.lastAutoStatus);
        statusPart.hidden = !info.statusText;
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

export function registerMonokETagStatusPill(): boolean {
  return defineCustomElementOnce(MONOK_ETAG_STATUS_PILL_TAG, MonokETagStatusPillElement);
}
