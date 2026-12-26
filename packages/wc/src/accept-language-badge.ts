import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_ACCEPT_LANGUAGE_BADGE_TAG = 'mk-wc-accept-language-badge';

export type MonokAcceptLanguageState = 'matched' | 'fallback' | 'none';

export interface MonokAcceptLanguageRange {
  readonly tag: string;
  readonly quality: number;
}

const LANG_TAG_RE = /^(?:\*|[a-zA-Z]{1,8}(?:-[a-zA-Z0-9]{1,8})*)$/;
const Q_VALUE_RE = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;

/**
 * RFC 9110 Section 12.5.4 `Accept-Language` parser.
 * Supports `q=` quality weights (`0..1`, up to 3 decimals) and rejects duplicate `q=` params.
 */
export function parseMonokAcceptLanguage(
  header: string | null | undefined
): MonokAcceptLanguageRange[] {
  if (typeof header !== 'string') return [];
  if (/[\x00-\x08\x0a-\x1f\x7f]/.test(header)) return [];
  const trimmed = header.trim();
  if (!trimmed) return [];

  const parsed: Array<MonokAcceptLanguageRange & { order: number }> = [];
  const items = trimmed.split(',');
  for (let i = 0; i < items.length; i += 1) {
    const rawItem = (items[i] ?? '').trim();
    if (!rawItem) continue;
    const parts = rawItem.split(';');
    const tag = (parts[0] ?? '').trim().toLowerCase();
    if (!LANG_TAG_RE.test(tag)) continue;

    let quality = 1;
    let seenQ = false;
    let valid = true;
    for (let j = 1; j < parts.length; j += 1) {
      const param = (parts[j] ?? '').trim();
      if (!param) continue;
      const eq = param.indexOf('=');
      if (eq <= 0) {
        valid = false;
        break;
      }
      const key = param.slice(0, eq).trim().toLowerCase();
      const val = param.slice(eq + 1).trim();
      if (key === 'q') {
        if (seenQ || !Q_VALUE_RE.test(val)) {
          valid = false;
          break;
        }
        seenQ = true;
        quality = Number(val);
      }
    }
    if (!valid) continue;
    parsed.push({ tag, quality, order: i });
  }

  parsed.sort((a, b) => (b.quality !== a.quality ? b.quality - a.quality : a.order - b.order));
  return parsed.map(({ tag, quality }) => ({ tag, quality }));
}

function matchScore(candidateLower: string, rangeTag: string): number {
  if (rangeTag === candidateLower) return 3;
  if (rangeTag === '*') return 1;
  if (candidateLower.startsWith(`${rangeTag}-`) || rangeTag.startsWith(`${candidateLower}-`)) {
    return 2;
  }
  return 0;
}

function getExcludedAncestorLength(candidateLower: string, excluded: ReadonlySet<string>): number {
  const segments = candidateLower.split('-');
  for (let len = segments.length - 1; len >= 1; len -= 1) {
    const prefix = segments.slice(0, len).join('-');
    if (excluded.has(prefix)) return prefix.length;
  }
  return 0;
}

/**
 * RFC 9110 Section 12.5.4 BCP-47 language negotiator.
 * Enforces explicit `q=0` exclusions (exact and ancestor prefixes) before wildcard `*` matching,
 * and breaks equal quality + specificity ties using header order.
 */
export function negotiateMonokLanguage(
  header: string | null | undefined,
  supported: readonly string[],
  fallback?: string
): string | null {
  if (supported.length === 0) return fallback ?? null;
  const ranges = parseMonokAcceptLanguage(header);
  if (ranges.length === 0) return fallback ?? supported[0] ?? null;

  const excluded = new Set(ranges.filter((r) => r.quality === 0).map((r) => r.tag));
  const accepted = ranges.filter((r) => r.quality > 0);

  let bestLang: string | null = null;
  let bestQ = -1;
  let bestSpecificity = -1;
  let bestOrder = Number.POSITIVE_INFINITY;

  for (const cand of supported) {
    const candLower = cand.trim().toLowerCase();
    if (!candLower) continue;

    // Exact q=0 exclusion blocks the candidate regardless of wildcard `*`.
    if (excluded.has(candLower)) continue;
    const excludedPrefixLen = getExcludedAncestorLength(candLower, excluded);
    if (excludedPrefixLen > 0) {
      // Allow only if an accepted range is strictly more specific than the excluded prefix.
      const hasMoreSpecificAccepted = accepted.some(
        (r) => r.tag !== '*' && r.tag.length > excludedPrefixLen && matchScore(candLower, r.tag) >= 2
      );
      if (!hasMoreSpecificAccepted) continue;
    }

    // Per RFC 9110 §12.5.4 / RFC 4647, resolve each candidate's own most-specific matching range
    // so an exact/prefix weight (e.g. zh-Hant-TW;q=0.8) is not overshadowed by wildcard `*` (q=1).
    let candQ = -1;
    let candSpec = -1;
    let candOrder = Number.POSITIVE_INFINITY;
    for (let idx = 0; idx < accepted.length; idx += 1) {
      const r = accepted[idx]!;
      if (r.tag === '*' && excluded.has('*')) continue;
      const spec = matchScore(candLower, r.tag);
      if (spec === 0) continue;
      if (
        spec > candSpec ||
        (spec === candSpec && r.quality > candQ) ||
        (spec === candSpec && r.quality === candQ && idx < candOrder)
      ) {
        candQ = r.quality;
        candSpec = spec;
        candOrder = idx;
      }
    }
    if (candSpec <= 0) continue;
    if (
      candQ > bestQ ||
      (candQ === bestQ && candSpec > bestSpecificity) ||
      (candQ === bestQ && candSpec === bestSpecificity && candOrder < bestOrder)
    ) {
      bestQ = candQ;
      bestSpecificity = candSpec;
      bestOrder = candOrder;
      bestLang = cand;
    }
  }

  return bestLang ?? fallback ?? null;
}

/**
 * Tier-2 non-destructive Light DOM Web Component enhancer for `<mk-wc-accept-language-badge>`.
 * Attributes:
 * - `header`: RFC 9110 `Accept-Language` header value
 * - `supported`: comma-separated BCP-47 supported locales (e.g. `en-US, zh-CN`)
 * - `fallback`: optional fallback locale when negotiation yields no match
 */
export class MonokAcceptLanguageBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['header', 'supported', 'fallback'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoLang: string | null = null;
  private lastAutoQuality: string | null = null;
  private lastAutoStatus: string | null = null;
  private lastAutoHost: string | null = null;

  get header(): string {
    return this.getAttribute('header') ?? '';
  }

  set header(next: string) {
    this.setAttribute('header', next);
  }

  get supported(): string {
    return this.getAttribute('supported') ?? '';
  }

  set supported(next: string) {
    this.setAttribute('supported', next);
  }

  get fallback(): string {
    return this.getAttribute('fallback') ?? '';
  }

  set fallback(next: string) {
    this.setAttribute('fallback', next);
  }

  get resolvedLanguage(): string | null {
    return this.computeState().resolved;
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private getSupportedList(): string[] {
    const raw = this.supported.trim();
    if (!raw) return ['en-US', 'zh-CN'];
    return raw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  private computeState(): {
    ranges: MonokAcceptLanguageRange[];
    resolved: string | null;
    state: MonokAcceptLanguageState;
    topQuality: string | null;
    statusText: string;
  } {
    const ranges = parseMonokAcceptLanguage(this.header);
    const supportedList = this.getSupportedList();
    const fallbackVal = this.fallback.trim() || undefined;
    const matched = negotiateMonokLanguage(this.header, supportedList, undefined);
    const resolved = matched ?? fallbackVal ?? null;
    const state: MonokAcceptLanguageState = matched
      ? 'matched'
      : fallbackVal
        ? 'fallback'
        : 'none';
    const firstAccepted = ranges.find((r) => r.quality > 0);
    const topQuality = firstAccepted
      ? firstAccepted.quality.toFixed(3).replace(/\.?0+$/, '')
      : null;
    const statusText =
      state === 'matched' ? 'Matched' : state === 'fallback' ? 'Fallback' : 'No match';
    return { ranges, resolved, state, topQuality, statusText };
  }

  private getPart(part: string): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return candidate && candidate.closest(MONOK_ACCEPT_LANGUAGE_BADGE_TAG) === this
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
    this.setAttribute('data-scope', 'accept-language-badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }

    const info = this.computeState();
    this.setAttribute('data-resolved', String(info.resolved !== null));
    this.setAttribute('data-state', info.state);
    this.setAttribute('data-range-count', String(info.ranges.length));
    if (info.resolved) {
      this.setAttribute('data-lang', info.resolved);
    } else {
      this.removeAttribute('data-lang');
    }
    if (info.topQuality !== null) {
      this.setAttribute('data-quality', info.topQuality);
    } else {
      this.removeAttribute('data-quality');
    }

    const langText = info.resolved ?? 'No match';
    const qualityText = info.topQuality !== null ? `q=${info.topQuality}` : '';
    const ariaParts = [langText];
    if (qualityText) ariaParts.push(qualityText);
    if (info.state !== 'none') ariaParts.push(info.statusText);
    const ariaText = ariaParts.join(' · ');

    this.lastAutoAriaLabel = this.setAutoAttr('aria-label', ariaText, this.lastAutoAriaLabel);
    this.lastAutoTitle = this.setAutoAttr('title', ariaText, this.lastAutoTitle);

    const langPart = this.getPart('lang');
    const qualityPart = this.getPart('quality');
    const statusPart = this.getPart('status');
    if (langPart || qualityPart || statusPart) {
      this.lastAutoLang = this.writeAutoPart(langPart, langText, this.lastAutoLang);
      if (qualityPart) {
        this.lastAutoQuality = this.writeAutoPart(qualityPart, qualityText, this.lastAutoQuality);
        qualityPart.hidden = !qualityText;
      }
      if (statusPart) {
        this.lastAutoStatus = this.writeAutoPart(statusPart, info.statusText, this.lastAutoStatus);
        statusPart.hidden = info.state === 'none';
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

export function registerMonokAcceptLanguageBadge(): boolean {
  return defineCustomElementOnce(MONOK_ACCEPT_LANGUAGE_BADGE_TAG, MonokAcceptLanguageBadgeElement);
}
