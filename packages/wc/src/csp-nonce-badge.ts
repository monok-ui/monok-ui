import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_CSP_NONCE_BADGE_TAG = 'mk-wc-csp-nonce-badge';

export interface MonokCspNonceCheck {
  readonly isValid: boolean;
  readonly rawByteLength: number;
  readonly reason: 'empty' | 'invalid_charset' | 'insufficient_entropy' | null;
}

const B64_RE = /^[A-Za-z0-9+/_-]+={0,2}$/;

/**
 * Zero-DOM ES2022 W3C CSP Level 3 nonce validator.
 * Verifies Base64/Base64URL charset and minimum 128 bits (16 raw bytes) pre-encoding length.
 * Matches `packages/core/src/machines/csp-nonce.ts`.
 */
export function validateMonokCspNonce(
  raw: string | null | undefined,
  minRawBytes = 16
): MonokCspNonceCheck {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return { isValid: false, rawByteLength: 0, reason: 'empty' };
  }
  const trimmed = raw.trim();
  if (!B64_RE.test(trimmed)) {
    return { isValid: false, rawByteLength: 0, reason: 'invalid_charset' };
  }
  const unpaddedLen = trimmed.replace(/=+$/, '').length;
  if (unpaddedLen % 4 === 1) {
    return { isValid: false, rawByteLength: 0, reason: 'invalid_charset' };
  }
  const rawByteLength = Math.floor((unpaddedLen * 3) / 4);
  const minBytes = Number.isFinite(minRawBytes) && minRawBytes >= 1 ? Math.floor(minRawBytes) : 16;
  if (rawByteLength < minBytes) {
    return { isValid: false, rawByteLength, reason: 'insufficient_entropy' };
  }
  return { isValid: true, rawByteLength, reason: null };
}

function formatStatusLabel(check: MonokCspNonceCheck): string {
  if (check.isValid) return 'Valid CSP nonce';
  if (check.reason === 'empty') return 'Missing nonce';
  if (check.reason === 'invalid_charset') return 'Invalid charset';
  return 'Low entropy';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-csp-nonce-badge>`.
 * Attributes:
 * - `nonce`: Base64/Base64URL CSP nonce value
 * - `min-raw-bytes`: minimum pre-encoding byte length (default `16`, i.e. 128 bits)
 *
 * Non-destructive invariants:
 * - Never clears `innerHTML`, moves, wraps, or deletes framework-owned child DOM nodes.
 * - Writes text only into empty/auto-written `[data-part="status"]`, `[data-part="entropy"]`,
 *   or an empty/auto-written host element.
 * - Preserves hand-authored `role`, `aria-label`, and `title`.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokCspNonceBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['nonce', 'min-raw-bytes'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoStatus: string | null = null;
  private lastAutoEntropy: string | null = null;
  private lastAutoHost: string | null = null;

  get nonceValue(): string {
    return this.getAttribute('nonce') ?? '';
  }

  set nonceValue(next: string) {
    this.setAttribute('nonce', next);
  }

  get minRawBytes(): number {
    const raw = this.getAttribute('min-raw-bytes');
    if (raw === null || raw.trim() === '') return 16;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 16;
  }

  set minRawBytes(next: number) {
    this.setAttribute('min-raw-bytes', String(next));
  }

  get check(): MonokCspNonceCheck {
    return validateMonokCspNonce(this.nonceValue, this.minRawBytes);
  }

  get isValid(): boolean {
    return this.check.isValid;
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
    return candidate && candidate.closest(MONOK_CSP_NONCE_BADGE_TAG) === this ? candidate : null;
  }

  private setAutoAttr(
    name: 'aria-label' | 'title',
    nextValue: string | null,
    lastValue: string | null
  ): string | null {
    if (nextValue === null) {
      if (lastValue !== null && this.getAttribute(name) === lastValue) {
        this.removeAttribute(name);
      }
      return null;
    }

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
    this.setAttribute('data-scope', 'csp-nonce-badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
    }

    const result = validateMonokCspNonce(this.nonceValue, this.minRawBytes);
    const statusText = formatStatusLabel(result);
    const entropyText = `${result.rawByteLength * 8}b`;
    const ariaText = `${statusText} (${result.rawByteLength} raw bytes)`;

    this.setAttribute('data-valid', result.isValid ? 'true' : 'false');
    this.setAttribute('data-bytes', String(result.rawByteLength));
    this.setAttribute('data-bits', String(result.rawByteLength * 8));
    if (result.reason) {
      this.setAttribute('data-reason', result.reason);
    } else {
      this.removeAttribute('data-reason');
    }

    this.lastAutoAriaLabel = this.setAutoAttr('aria-label', ariaText, this.lastAutoAriaLabel);
    this.lastAutoTitle = this.setAutoAttr('title', ariaText, this.lastAutoTitle);

    const statusPart = this.getPart('status');
    const entropyPart = this.getPart('entropy');
    if (statusPart || entropyPart) {
      this.lastAutoStatus = this.writeAutoPart(statusPart, statusText, this.lastAutoStatus);
      this.lastAutoEntropy = this.writeAutoPart(entropyPart, entropyText, this.lastAutoEntropy);
      return;
    }

    if (
      this.children.length === 0 &&
      (this.textContent === '' || this.textContent === this.lastAutoHost)
    ) {
      const combined = `${statusText} · ${entropyText}`;
      this.textContent = combined;
      this.lastAutoHost = combined;
    }
  }
}

export function registerMonokCspNonceBadge(): boolean {
  return defineCustomElementOnce(MONOK_CSP_NONCE_BADGE_TAG, MonokCspNonceBadgeElement);
}
