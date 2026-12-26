import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_EXTERNAL_LINK_TAG = 'mk-wc-external-link';

export interface MonokExternalLinkRelOptions {
  readonly target?: string;
  readonly existingRel?: string;
  readonly stripReferrer?: boolean;
  readonly ugc?: boolean;
}

const BLOCKED_SCHEME_RE = /^(?:javascript|data|vbscript):/i;
const STRIP_CTRL_WS_RE = /[\u0000-\u0020\u007f]+/g;
const ABSOLUTE_HTTP_RE = /^https?:\/\//i;

/**
 * Returns `true` for dangerous URI schemes (`javascript:`, `data:`, `vbscript:`) even when
 * obfuscated with ASCII whitespace or control characters.
 */
export function isBlockedMonokHref(href: string): boolean {
  const normalized = href.replace(STRIP_CTRL_WS_RE, '');
  return BLOCKED_SCHEME_RE.test(normalized);
}

/**
 * Detects whether `href` points to an external HTTP(S) origin relative to `baseOrigin`
 * (or `location.origin` when available). Returns `false` for blocked, empty, hash-only,
 * relative, or non-HTTP(S) URLs.
 */
export function isExternalMonokUrl(href: string, baseOrigin?: string): boolean {
  const trimmed = href.trim();
  if (!trimmed || trimmed.startsWith('#')) return false;
  if (isBlockedMonokHref(trimmed)) return false;

  const fallbackOrigin =
    baseOrigin && baseOrigin.trim().length > 0 && baseOrigin !== 'null'
      ? baseOrigin.trim()
      : typeof location !== 'undefined' && location.origin && location.origin !== 'null'
        ? location.origin
        : undefined;

  if (!ABSOLUTE_HTTP_RE.test(trimmed)) {
    if (!fallbackOrigin) return false;
    try {
      const parsed = new URL(trimmed, fallbackOrigin);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
      return parsed.origin !== fallbackOrigin;
    } catch {
      return false;
    }
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (!fallbackOrigin) return true;
    return parsed.origin !== fallbackOrigin;
  } catch {
    return false;
  }
}

/**
 * Zero-DOM ES2022 `rel` resolver aligned with `packages/core/src/machines/external-link-rel.ts`.
 * When `target === '_blank'`, ensures `noopener` and defaults `noreferrer` on (opt out with
 * `stripReferrer: false` for trusted partner/internal analytics).
 */
export function resolveMonokExternalLinkRel(
  options: MonokExternalLinkRelOptions = {}
): string | undefined {
  const tokens = new Set(
    (options.existingRel ?? '')
      .split(/\s+/)
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0)
  );
  if (options.target === '_blank') {
    tokens.add('noopener');
    if (options.stripReferrer !== false) {
      tokens.add('noreferrer');
    }
  } else if (options.stripReferrer) {
    tokens.add('noreferrer');
  }
  if (options.ugc) {
    tokens.add('ugc');
  }
  return tokens.size > 0 ? Array.from(tokens).join(' ') : undefined;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-external-link>`.
 * Attributes:
 * - `href`: target URL (overrides child `<a>` href when provided)
 * - `target`: anchor target (e.g. `"_blank"`)
 * - `rel`: additional rel tokens merged safely
 * - `base-origin`: optional origin override for deterministic external detection
 * - `strip-referrer`: set `"false"` to keep `noopener` without `noreferrer` on `target="_blank"`
 * - `ugc`: presence/boolean attribute adding `rel="ugc"`
 *
 * Non-destructive invariants:
 * - Enhances an existing child `<a data-part="anchor">` or `<a>` without creating, moving, or deleting DOM nodes.
 * - Blocks `javascript:`, `data:`, and `vbscript:` URLs by stripping `href`, marking `data-blocked="true"` & `aria-disabled="true"`, and preventing clicks.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokExternalLinkElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['href', 'target', 'rel', 'base-origin', 'strip-referrer', 'ugc'];
  }

  private lastAutoDisabled = false;
  private lastAutoTabIndex = false;
  private lastAutoHref: string | null = null;
  private lastAnchorBlocked = false;
  private originalAnchorRel: string | null = null;
  private capturedAnchorRel = false;
  private lastAutoRel: string | null = null;
  private boundAnchor: HTMLAnchorElement | null = null;

  private readonly handleClick = (event: Event): void => {
    if (this.getAttribute('data-blocked') === 'true') {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  get isBlocked(): boolean {
    return this.getAttribute('data-blocked') === 'true';
  }

  get isExternal(): boolean {
    return this.getAttribute('data-external') === 'true';
  }

  get resolvedRel(): string | undefined {
    const anchor = this.getAnchor();
    const target = this.getEffectiveTarget(anchor);
    const parts: string[] = [];
    if (anchor) {
      const anchorRel = this.capturedAnchorRel ? this.originalAnchorRel : anchor.getAttribute('rel');
      if (anchorRel) parts.push(anchorRel);
    }
    const hostRel = this.getAttribute('rel');
    if (hostRel) parts.push(hostRel);
    const existingRel = parts.length > 0 ? parts.join(' ') : undefined;
    return resolveMonokExternalLinkRel({
      target,
      existingRel,
      stripReferrer: this.getStripReferrerOption(),
      ugc: this.hasUgc(),
    });
  }

  connectedCallback(): void {
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.boundAnchor) {
      this.boundAnchor.removeEventListener('click', this.handleClick);
      this.boundAnchor = null;
    }
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getAnchor(): HTMLAnchorElement | null {
    const partAnchor = this.querySelector<HTMLAnchorElement>('a[data-part="anchor"]');
    if (partAnchor && partAnchor.closest(MONOK_EXTERNAL_LINK_TAG) === this) return partAnchor;
    const anyAnchor = this.querySelector<HTMLAnchorElement>('a');
    return anyAnchor && anyAnchor.closest(MONOK_EXTERNAL_LINK_TAG) === this ? anyAnchor : null;
  }

  private getIndicator(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="indicator"]');
    return candidate && candidate.closest(MONOK_EXTERNAL_LINK_TAG) === this ? candidate : null;
  }

  private getStripReferrerOption(): boolean | undefined {
    if (!this.hasAttribute('strip-referrer')) return undefined;
    const raw = (this.getAttribute('strip-referrer') ?? '').trim().toLowerCase();
    if (raw === 'false' || raw === '0' || raw === 'off') return false;
    return true;
  }

  private hasUgc(): boolean {
    if (!this.hasAttribute('ugc')) return false;
    const raw = (this.getAttribute('ugc') ?? '').trim().toLowerCase();
    return raw !== 'false' && raw !== '0' && raw !== 'off';
  }

  private getEffectiveTarget(anchor: HTMLAnchorElement | null): string | undefined {
    const fromHost = this.getAttribute('target')?.trim();
    if (fromHost) return fromHost;
    const fromAnchor = anchor?.getAttribute('target')?.trim();
    return fromAnchor || undefined;
  }

  private getMergedBaseRel(anchor: HTMLAnchorElement | null): string | undefined {
    const parts: string[] = [];
    if (anchor) {
      const currentRel = anchor.getAttribute('rel');
      if (!this.capturedAnchorRel || currentRel !== this.lastAutoRel) {
        this.originalAnchorRel = currentRel;
        this.capturedAnchorRel = true;
      }
      if (this.originalAnchorRel) parts.push(this.originalAnchorRel);
    }
    const hostRel = this.getAttribute('rel');
    if (hostRel) parts.push(hostRel);
    return parts.length > 0 ? parts.join(' ') : undefined;
  }

  private bindAnchorListener(anchor: HTMLAnchorElement | null): void {
    if (this.boundAnchor === anchor) return;
    if (this.boundAnchor) {
      this.boundAnchor.removeEventListener('click', this.handleClick);
    }
    this.boundAnchor = anchor;
    this.capturedAnchorRel = false;
    this.originalAnchorRel = null;
    this.lastAutoRel = null;
    if (anchor) {
      anchor.addEventListener('click', this.handleClick);
    }
  }

  private syncState(): void {
    this.setAttribute('data-scope', 'external-link');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }

    const anchor = this.getAnchor();
    const indicator = this.getIndicator();
    this.bindAnchorListener(anchor);

    const hasHostHref = this.hasAttribute('href');
    const rawHref = hasHostHref
      ? (this.getAttribute('href') ?? '')
      : (anchor?.getAttribute('href') ?? (this.lastAnchorBlocked ? '' : (this.lastAutoHref ?? '')));
    const trimmedHref = rawHref.trim();

    if (!trimmedHref) {
      this.setAttribute('data-empty', 'true');
      this.setAttribute('data-valid', 'false');
      this.setAttribute('data-blocked', 'false');
      this.setAttribute('data-external', 'false');
      if (indicator) {
        indicator.hidden = true;
      }
      return;
    }

    if (isBlockedMonokHref(trimmedHref)) {
      this.setAttribute('data-empty', 'false');
      this.setAttribute('data-valid', 'false');
      this.setAttribute('data-blocked', 'true');
      this.setAttribute('data-external', 'false');
      if (anchor) {
        if (anchor.hasAttribute('href')) {
          anchor.removeAttribute('href');
        }
        anchor.setAttribute('data-blocked', 'true');
        anchor.setAttribute('data-external', 'false');
        if (!anchor.hasAttribute('aria-disabled')) {
          anchor.setAttribute('aria-disabled', 'true');
          this.lastAutoDisabled = true;
        }
        if (!anchor.hasAttribute('tabindex')) {
          anchor.setAttribute('tabindex', '-1');
          this.lastAutoTabIndex = true;
        }
        this.lastAnchorBlocked = true;
      }
      if (indicator) {
        indicator.hidden = true;
      }
      return;
    }

    const external = isExternalMonokUrl(trimmedHref, this.getAttribute('base-origin') ?? undefined);
    const effectiveTarget = this.getEffectiveTarget(anchor);
    const existingRel = this.getMergedBaseRel(anchor);
    const resolvedRel = resolveMonokExternalLinkRel({
      target: effectiveTarget,
      existingRel,
      stripReferrer: this.getStripReferrerOption(),
      ugc: this.hasUgc(),
    });

    this.setAttribute('data-empty', 'false');
    this.setAttribute('data-valid', 'true');
    this.setAttribute('data-blocked', 'false');
    this.setAttribute('data-external', external ? 'true' : 'false');
    this.lastAutoHref = trimmedHref;

    if (anchor) {
      if (hasHostHref || this.lastAnchorBlocked) {
        anchor.setAttribute('href', trimmedHref);
      }
      if (this.hasAttribute('target')) {
        if (effectiveTarget) {
          anchor.setAttribute('target', effectiveTarget);
        } else {
          anchor.removeAttribute('target');
        }
      }
      if (resolvedRel) {
        anchor.setAttribute('rel', resolvedRel);
        this.lastAutoRel = resolvedRel;
      } else if (this.lastAutoRel !== null && anchor.getAttribute('rel') === this.lastAutoRel) {
        anchor.removeAttribute('rel');
        this.lastAutoRel = null;
      }
      anchor.setAttribute('data-blocked', 'false');
      anchor.setAttribute('data-external', external ? 'true' : 'false');
      if (this.lastAutoDisabled && anchor.getAttribute('aria-disabled') === 'true') {
        anchor.removeAttribute('aria-disabled');
        this.lastAutoDisabled = false;
      }
      if (this.lastAutoTabIndex && anchor.getAttribute('tabindex') === '-1') {
        anchor.removeAttribute('tabindex');
        this.lastAutoTabIndex = false;
      }
      this.lastAnchorBlocked = false;
    }

    if (indicator) {
      indicator.hidden = !external;
    }
  }
}

export function registerMonokExternalLink(): boolean {
  return defineCustomElementOnce(MONOK_EXTERNAL_LINK_TAG, MonokExternalLinkElement);
}
