import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_LINK_REL_BADGE_TAG = 'mk-wc-link-rel-badge';

export type MonokLinkRelState = 'valid' | 'empty' | 'invalid';

export interface MonokParsedWebLink {
  readonly url: string;
  readonly rel: string;
  readonly title: string | null;
}

export interface MonokPaginationLinks {
  readonly next: string | null;
  readonly prev: string | null;
  readonly first: string | null;
  readonly last: string | null;
}

const UNSAFE_SCHEME_RE = /^(?:javascript|data|vbscript):/i;
const CONTROL_AND_SPACE_RE = /[\u0000-\u0020\u007f]+/g;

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

function isBlockedLinkTarget(url: string): boolean {
  if (!url || url.includes('<') || url.includes('>')) return true;
  const normalized = url.replace(CONTROL_AND_SPACE_RE, '');
  return !normalized || UNSAFE_SCHEME_RE.test(normalized);
}

function splitLinkAware(input: string, delimiter: string): string[] | null {
  const out: string[] = [];
  let buf = '';
  let inQuotes = false;
  let inAngle = false;
  let escaped = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i]!;
    if (escaped) {
      buf += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\' && inQuotes) {
      buf += ch;
      escaped = true;
      continue;
    }
    if (ch === '"' && !inAngle) {
      inQuotes = !inQuotes;
      buf += ch;
      continue;
    }
    if (!inQuotes) {
      if (ch === '<') {
        if (inAngle) return null;
        inAngle = true;
      } else if (ch === '>') {
        if (!inAngle) return null;
        inAngle = false;
      }
    }
    if (ch === delimiter && !inQuotes && !inAngle) {
      out.push(buf);
      buf = '';
    } else {
      buf += ch;
    }
  }
  if (inQuotes || inAngle || escaped) return null;
  out.push(buf);
  return out;
}

function unquoteParam(raw: string): string {
  const s = trimHttpOws(raw);
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    return s.slice(1, -1).replace(/\\(.)/g, '$1');
  }
  return s;
}

/**
 * Strict RFC 8288 Web Linking (`Link:`) HTTP header parser.
 * Uses quote- and angle-bracket-aware splitting, keeps the first `rel` parameter per entry,
 * rejects CRLF/NUL/DEL/C0 controls, rejects unclosed quotes/angle-brackets, and blocks
 * `javascript:`, `data:`, and `vbscript:` target URLs (including obfuscated variants).
 */
export function parseMonokLinkHeader(header: string | null | undefined): MonokParsedWebLink[] {
  if (typeof header !== 'string' || hasUnsafeHeaderControlChars(header)) return [];
  const entries = splitLinkAware(header, ',');
  if (!entries) return [];

  const results: MonokParsedWebLink[] = [];
  for (const rawEntry of entries) {
    const entry = trimHttpOws(rawEntry);
    if (!entry) continue;
    const sections = splitLinkAware(entry, ';');
    if (!sections) continue;
    const urlPart = trimHttpOws(sections[0] ?? '');
    if (!urlPart.startsWith('<') || !urlPart.endsWith('>')) continue;
    const url = trimHttpOws(urlPart.slice(1, -1));
    if (isBlockedLinkTarget(url)) continue;

    let rel = '';
    let seenRel = false;
    let title: string | null = null;
    for (let i = 1; i < sections.length; i += 1) {
      const seg = trimHttpOws(sections[i] ?? '');
      const eq = seg.indexOf('=');
      if (eq <= 0) continue;
      const key = trimHttpOws(seg.slice(0, eq)).toLowerCase();
      const val = unquoteParam(seg.slice(eq + 1));
      if (key === 'rel') {
        if (!seenRel) {
          seenRel = true;
          rel = val.toLowerCase();
        }
      } else if (key === 'title' && val && title === null) {
        title = val;
      }
    }
    if (!rel) continue;
    for (const singleRel of rel.split(/[ \t]+/).filter(Boolean)) {
      results.push({ url, rel: singleRel, title });
    }
  }
  return results;
}

/**
 * Extracts standard pagination links (`next`, `prev`, `first`, `last`) from an RFC 8288 `Link:` header.
 */
export function getMonokPaginationLinks(header: string | null | undefined): MonokPaginationLinks {
  const links = parseMonokLinkHeader(header);
  const find = (rel: string): string | null => links.find((l) => l.rel === rel)?.url ?? null;
  return {
    next: find('next'),
    prev: find('prev'),
    first: find('first'),
    last: find('last'),
  };
}

/**
 * Tier-2 non-destructive Light DOM Web Component enhancer for `<mk-wc-link-rel-badge>`.
 * Attributes:
 * - `header`: raw RFC 8288 `Link:` header value
 * - `rel`: optional link relation filter (e.g. `next`, `prev`, `canonical`)
 */
export class MonokLinkRelBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['header', 'rel'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoStatus: string | null = null;
  private lastAutoSummary: string | null = null;
  private lastAutoHost: string | null = null;

  get header(): string {
    return this.getAttribute('header') ?? '';
  }

  set header(next: string) {
    this.setAttribute('header', next);
  }

  get rel(): string {
    return (this.getAttribute('rel') ?? '').trim().toLowerCase();
  }

  set rel(next: string) {
    this.setAttribute('rel', next);
  }

  get links(): MonokParsedWebLink[] {
    return parseMonokLinkHeader(this.header);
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
    return candidate && candidate.closest(MONOK_LINK_REL_BADGE_TAG) === this ? candidate : null;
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
    this.setAttribute('data-scope', 'link-rel-badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }

    const rawHeader = this.header;
    const trimmedRaw = trimHttpOws(rawHeader);
    const filterRel = this.rel;
    const parsed = parseMonokLinkHeader(rawHeader);
    const matched = filterRel ? parsed.filter((l) => l.rel === filterRel) : parsed;

    let state: MonokLinkRelState;
    if (!trimmedRaw) {
      state = 'empty';
    } else if (parsed.length === 0 || (filterRel !== '' && matched.length === 0)) {
      state = 'invalid';
    } else {
      state = 'valid';
    }

    this.setAttribute('data-state', state);
    this.setAttribute('data-valid', String(state === 'valid'));
    this.setAttribute('data-link-count', String(matched.length));
    if (filterRel) {
      this.setAttribute('data-rel', filterRel);
    } else {
      this.removeAttribute('data-rel');
    }

    const statusText =
      state === 'valid'
        ? filterRel
          ? `rel=${filterRel}`
          : `${matched.length} ${matched.length === 1 ? 'link' : 'links'}`
        : state === 'empty'
          ? 'No links'
          : 'Invalid link';
    const summaryText =
      state === 'valid'
        ? filterRel
          ? matched[0]!.url
          : matched.map((l) => l.rel).join(', ')
        : '';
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

export function registerMonokLinkRelBadge(): boolean {
  return defineCustomElementOnce(MONOK_LINK_REL_BADGE_TAG, MonokLinkRelBadgeElement);
}
