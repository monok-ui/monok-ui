import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_HTTP_CACHE_BADGE_TAG = 'mk-wc-http-cache-badge';

export type MonokHttpCacheState = 'invalid' | 'no-store' | 'cacheable' | 'revalidate' | 'none';

const TCHAR_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

/** RFC 9110 `tchar` header name check. */
export function isValidMonokHttpHeaderName(name: string): boolean {
  return name.length > 0 && TCHAR_RE.test(name);
}

/** Rejects CRLF injection (`\r`, `\n`, `\0`), DEL (`\x7f`), and unsafe C0 control chars. */
export function isValidMonokHttpHeaderValue(value: string): boolean {
  if (/[\r\n\0\x7f]/.test(value)) return false;
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 && code !== 0x09) return false;
  }
  return true;
}

/**
 * Directive-list `no-store` detector per RFC 9111 (never uses substring `.includes('no-store')`).
 */
export function hasMonokCacheControlNoStore(headerValue: string): boolean {
  if (!isValidMonokHttpHeaderValue(headerValue)) return false;
  return headerValue
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .includes('no-store');
}

/**
 * Extracts `max-age` seconds from `Cache-Control`, returning `null` if invalid,
 * missing, or overridden by a `no-store` directive anywhere in the directive list.
 */
export function parseMonokCacheControlMaxAge(headerValue: string): number | null {
  if (!isValidMonokHttpHeaderValue(headerValue)) return null;
  const parts = headerValue.split(',').map((p) => p.trim().toLowerCase());
  if (parts.includes('no-store')) return null;
  for (const part of parts) {
    if (part.startsWith('max-age=')) {
      const raw = part.slice('max-age='.length);
      if (!/^\d+$/.test(raw)) return null;
      const n = Number(raw);
      return Number.isSafeInteger(n) ? n : null;
    }
  }
  return null;
}

/**
 * Extracts and sanitizes filename from `Content-Disposition`:
 * - Rejects empty `filename*=UTF-8''` without falling back to `filename=`.
 * - Rejects malformed percent-encoding (e.g. `%ZZ`).
 * - Rejects decoded CRLF/null/control chars.
 * - Strips path traversal prefixes and rejects `.` / `..`.
 */
export function parseMonokContentDispositionFilename(headerValue: string): string | null {
  if (!isValidMonokHttpHeaderValue(headerValue)) return null;
  const extMatch = /(?:^|;)\s*filename\*\s*=\s*UTF-8''([^;\s]*)/i.exec(headerValue);
  let rawName: string | null = null;
  if (extMatch) {
    const encoded = extMatch[1] ?? '';
    if (!encoded) return null;
    try {
      rawName = decodeURIComponent(encoded);
    } catch {
      return null;
    }
    if (!isValidMonokHttpHeaderValue(rawName)) return null;
  } else {
    const quoted = /(?:^|;)\s*filename\s*=\s*"([^"]+)"/i.exec(headerValue);
    const bare = /(?:^|;)\s*filename\s*=\s*([^;\s"]+)/i.exec(headerValue);
    rawName = quoted?.[1] ?? bare?.[1] ?? null;
  }
  if (!rawName) return null;
  const base = rawName.split(/[/\\]/).pop()?.trim() ?? '';
  if (!base || base === '.' || base === '..') return null;
  return base;
}

/**
 * Tier-2 non-destructive Light DOM Web Component enhancer for `<mk-wc-http-cache-badge>`.
 * Attributes:
 * - `cache-control`: RFC 9111 `Cache-Control` header value
 * - `content-disposition`: RFC 6266 / 9110 `Content-Disposition` header value
 *
 * Non-destructive invariants:
 * - Never clears `innerHTML`, moves, wraps, or deletes framework-owned child DOM nodes.
 * - Writes text only into empty/auto-written `[data-part="label"]`, `[data-part="filename"]`,
 *   or an empty/auto-written host element.
 * - Preserves hand-authored `role`, `aria-label`, and `title`.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokHttpCacheBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['cache-control', 'content-disposition'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoLabel: string | null = null;
  private lastAutoFilename: string | null = null;
  private lastAutoHost: string | null = null;

  get cacheControl(): string {
    return this.getAttribute('cache-control') ?? '';
  }

  set cacheControl(next: string) {
    this.setAttribute('cache-control', next);
  }

  get contentDisposition(): string {
    return this.getAttribute('content-disposition') ?? '';
  }

  set contentDisposition(next: string) {
    this.setAttribute('content-disposition', next);
  }

  get cacheState(): MonokHttpCacheState {
    return this.computeState().state;
  }

  get maxAge(): number | null {
    return parseMonokCacheControlMaxAge(this.cacheControl);
  }

  get filename(): string | null {
    return this.contentDisposition
      ? parseMonokContentDispositionFilename(this.contentDisposition)
      : null;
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
    valid: boolean;
    noStore: boolean;
    maxAge: number | null;
    cacheable: boolean;
    state: MonokHttpCacheState;
    label: string;
    filename: string | null;
  } {
    const cc = this.cacheControl;
    const cd = this.contentDisposition;
    const ccValid = isValidMonokHttpHeaderValue(cc);
    const cdValid = !cd || isValidMonokHttpHeaderValue(cd);
    const valid = ccValid && cdValid;
    const noStore = ccValid && hasMonokCacheControlNoStore(cc);
    const maxAge = ccValid ? parseMonokCacheControlMaxAge(cc) : null;
    const filename = cd && cdValid ? parseMonokContentDispositionFilename(cd) : null;

    if (!valid) {
      return { valid: false, noStore: false, maxAge: null, cacheable: false, state: 'invalid', label: 'Invalid header', filename: null };
    }
    if (noStore) {
      return { valid: true, noStore: true, maxAge: null, cacheable: false, state: 'no-store', label: 'No store', filename };
    }
    if (maxAge === null) {
      return { valid: true, noStore: false, maxAge: null, cacheable: false, state: 'none', label: 'No max-age', filename };
    }
    if (maxAge === 0) {
      return { valid: true, noStore: false, maxAge: 0, cacheable: false, state: 'revalidate', label: 'Revalidate', filename };
    }
    return { valid: true, noStore: false, maxAge, cacheable: true, state: 'cacheable', label: `max-age=${maxAge}s`, filename };
  }

  private getPart(part: string): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return candidate && candidate.closest(MONOK_HTTP_CACHE_BADGE_TAG) === this ? candidate : null;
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
    this.setAttribute('data-scope', 'http-cache-badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }

    const info = this.computeState();
    this.setAttribute('data-valid', String(info.valid));
    this.setAttribute('data-cacheable', String(info.cacheable));
    this.setAttribute('data-no-store', String(info.noStore));
    this.setAttribute('data-state', info.state);
    this.setAttribute('data-has-filename', String(Boolean(info.filename)));
    if (info.maxAge !== null) {
      this.setAttribute('data-max-age', String(info.maxAge));
    } else {
      this.removeAttribute('data-max-age');
    }

    const ariaText = info.filename ? `${info.label} · ${info.filename}` : info.label;
    this.lastAutoAriaLabel = this.setAutoAttr('aria-label', ariaText, this.lastAutoAriaLabel);
    this.lastAutoTitle = this.setAutoAttr('title', ariaText, this.lastAutoTitle);

    const labelPart = this.getPart('label');
    const filenamePart = this.getPart('filename');
    if (labelPart || filenamePart) {
      this.lastAutoLabel = this.writeAutoPart(labelPart, info.label, this.lastAutoLabel);
      if (filenamePart) {
        this.lastAutoFilename = this.writeAutoPart(
          filenamePart,
          info.filename ?? '',
          this.lastAutoFilename
        );
        filenamePart.hidden = !info.filename;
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

export function registerMonokHttpCacheBadge(): boolean {
  return defineCustomElementOnce(MONOK_HTTP_CACHE_BADGE_TAG, MonokHttpCacheBadgeElement);
}
