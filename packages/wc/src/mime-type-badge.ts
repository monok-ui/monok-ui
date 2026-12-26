import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_MIME_TYPE_BADGE_TAG = 'mk-wc-mime-type-badge';

export type MonokMimeTypeState = 'invalid' | 'safe' | 'unsafe';

export interface MonokParsedMimeType {
  readonly type: string;
  readonly subtype: string;
  readonly essence: string;
  readonly charset: string | null;
  readonly isSafeInline: boolean;
}

const MIME_TOKEN_RE = /^[a-z0-9!#$&^_.+-]+$/i;
const UNSAFE_INLINE_ESSENCES = new Set([
  'text/html',
  'text/javascript',
  'text/ecmascript',
  'text/xml',
  'application/javascript',
  'application/x-javascript',
  'application/ecmascript',
  'application/xhtml+xml',
  'application/xml',
  'image/svg+xml',
]);

function hasUnsafeControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

function splitMimeSegments(raw: string): string[] {
  const parts: string[] = [];
  let inQuotes = false;
  let escaped = false;
  let start = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inQuotes && ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ';' && !inQuotes) {
      parts.push(raw.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(raw.slice(start));
  return parts;
}

/**
 * RFC 9110 Section 8.3.1 Media Type (MIME) parser & active-content inline guard.
 * Marks `text/html`, `image/svg+xml`, `application/xhtml+xml`, JS/ECMAScript, and XML
 * as `isSafeInline: false`. Rejects control chars in `charset`, whitespace around `/`,
 * and uses quote-aware `;` splitting with first-wins `charset`.
 */
export function parseMonokMimeType(raw: string | null | undefined): MonokParsedMimeType | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const segments = splitMimeSegments(trimmed);
  const essenceRaw = (segments[0] ?? '').trim().toLowerCase();
  const slashIdx = essenceRaw.indexOf('/');
  if (slashIdx <= 0 || slashIdx !== essenceRaw.lastIndexOf('/')) return null;
  const type = essenceRaw.slice(0, slashIdx);
  const subtype = essenceRaw.slice(slashIdx + 1);
  if (!MIME_TOKEN_RE.test(type) || !MIME_TOKEN_RE.test(subtype)) return null;

  let charset: string | null = null;
  for (let i = 1; i < segments.length; i += 1) {
    const part = (segments[i] ?? '').trim();
    if (!part) continue;
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim().toLowerCase();
    const val = part.slice(eq + 1).trim().replace(/^"(.*)"$/, '$1').trim();
    if (key === 'charset' && charset === null && val && !hasUnsafeControlChars(val)) {
      charset = val.toLowerCase();
    }
  }

  const essence = `${type}/${subtype}`;
  return {
    type,
    subtype,
    essence,
    charset,
    isSafeInline: !UNSAFE_INLINE_ESSENCES.has(essence),
  };
}

/** Matches a MIME type against a media range pattern (e.g. wildcard subtype with optional q-value). */
export function matchesMonokMimePattern(rawMime: string, pattern: string): boolean {
  const parsed = parseMonokMimeType(rawMime);
  if (!parsed || typeof pattern !== 'string') return false;
  const p = (pattern.split(';')[0] ?? '').trim().toLowerCase();
  if (!p) return false;
  if (p === '*/*') return true;
  if (p.endsWith('/*')) {
    return parsed.type === p.slice(0, -2);
  }
  const patParsed = parseMonokMimeType(p);
  return patParsed !== null && parsed.essence === patParsed.essence;
}

/**
 * Tier-2 non-destructive Light DOM Web Component enhancer for `<mk-wc-mime-type-badge>`.
 * Attributes:
 * - `mime-type`: RFC 9110 `Content-Type` / media type string (e.g. `image/svg+xml`)
 * - `accept`: optional comma-separated media range pattern list
 */
export class MonokMimeTypeBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['mime-type', 'accept'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoEssence: string | null = null;
  private lastAutoCharset: string | null = null;
  private lastAutoSafety: string | null = null;
  private lastAutoHost: string | null = null;

  get mimeType(): string {
    return this.getAttribute('mime-type') ?? '';
  }

  set mimeType(next: string) {
    this.setAttribute('mime-type', next);
  }

  get accept(): string {
    return this.getAttribute('accept') ?? '';
  }

  set accept(next: string) {
    this.setAttribute('accept', next);
  }

  get isSafeInline(): boolean {
    return parseMonokMimeType(this.mimeType)?.isSafeInline ?? false;
  }

  get essence(): string | null {
    return parseMonokMimeType(this.mimeType)?.essence ?? null;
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
    return candidate && candidate.closest(MONOK_MIME_TYPE_BADGE_TAG) === this ? candidate : null;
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
    this.setAttribute('data-scope', 'mime-type-badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }

    const parsed = parseMonokMimeType(this.mimeType);
    const valid = parsed !== null;
    const safeInline = Boolean(parsed?.isSafeInline);
    const state: MonokMimeTypeState = !valid ? 'invalid' : safeInline ? 'safe' : 'unsafe';

    this.setAttribute('data-valid', String(valid));
    this.setAttribute('data-safe-inline', String(safeInline));
    this.setAttribute('data-state', state);

    if (parsed) {
      this.setAttribute('data-essence', parsed.essence);
    } else {
      this.removeAttribute('data-essence');
    }
    if (parsed?.charset) {
      this.setAttribute('data-charset', parsed.charset);
    } else {
      this.removeAttribute('data-charset');
    }

    const acceptRaw = this.accept.trim();
    if (acceptRaw) {
      const patterns = acceptRaw.split(',').map((p) => p.trim()).filter(Boolean);
      const accepted =
        parsed !== null && patterns.some((p) => matchesMonokMimePattern(this.mimeType, p));
      this.setAttribute('data-accepted', String(accepted));
    } else {
      this.removeAttribute('data-accepted');
    }

    const essenceText = parsed ? parsed.essence : 'invalid/mime';
    const safetyText = parsed ? (parsed.isSafeInline ? 'Inline safe' : 'Download only') : '';
    const ariaParts = [essenceText];
    if (parsed?.charset) ariaParts.push(parsed.charset);
    if (safetyText) ariaParts.push(safetyText);
    const ariaText = ariaParts.join(' · ');

    this.lastAutoAriaLabel = this.setAutoAttr('aria-label', ariaText, this.lastAutoAriaLabel);
    this.lastAutoTitle = this.setAutoAttr('title', ariaText, this.lastAutoTitle);

    const essencePart = this.getPart('essence');
    const charsetPart = this.getPart('charset');
    const safetyPart = this.getPart('safety');
    if (essencePart || charsetPart || safetyPart) {
      this.lastAutoEssence = this.writeAutoPart(essencePart, essenceText, this.lastAutoEssence);
      if (charsetPart) {
        this.lastAutoCharset = this.writeAutoPart(
          charsetPart,
          parsed?.charset ?? '',
          this.lastAutoCharset
        );
        charsetPart.hidden = !parsed?.charset;
      }
      if (safetyPart) {
        this.lastAutoSafety = this.writeAutoPart(safetyPart, safetyText, this.lastAutoSafety);
        safetyPart.hidden = !safetyText;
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

export function registerMonokMimeTypeBadge(): boolean {
  return defineCustomElementOnce(MONOK_MIME_TYPE_BADGE_TAG, MonokMimeTypeBadgeElement);
}
