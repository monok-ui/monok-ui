import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_MASKED_VALUE_TAG = 'mk-wc-masked-value';

export type MonokMaskedValueKind = 'last4' | 'email' | 'secret';

function normalizeKind(raw: string | null): MonokMaskedValueKind {
  if (raw === 'last4' || raw === 'email' || raw === 'secret') return raw;
  return 'secret';
}

/**
 * Pure zero-DOM redactor matching `MonokPrivacyMaskService.maskLast4`.
 */
export function maskMonokLast4(raw: string, maskChar = '•'): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const chars = Array.from(trimmed);
  if (chars.length <= 4) return maskChar.repeat(chars.length);
  return `${maskChar.repeat(4)} ${chars.slice(-4).join('')}`;
}

/**
 * Pure zero-DOM redactor matching `MonokPrivacyMaskService.maskSecret`.
 */
export function maskMonokSecret(raw: string, visiblePrefix = 3, visibleSuffix = 4): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const chars = Array.from(trimmed);
  const pre = Number.isFinite(visiblePrefix) ? Math.max(0, Math.floor(visiblePrefix)) : 0;
  const suf = Number.isFinite(visibleSuffix) ? Math.max(0, Math.floor(visibleSuffix)) : 0;
  if (chars.length <= pre + suf + 2) {
    return '•'.repeat(Math.max(4, chars.length));
  }
  const start = pre > 0 ? chars.slice(0, pre).join('') : '';
  const end = suf > 0 ? chars.slice(-suf).join('') : '';
  return `${start}••••${end}`;
}

/**
 * Pure zero-DOM redactor matching `MonokPrivacyMaskService.maskEmail`.
 */
export function maskMonokEmail(raw: string): string {
  const trimmed = raw.trim();
  const at = trimmed.indexOf('@');
  if (at <= 0 || at >= trimmed.length - 1) {
    return maskMonokSecret(trimmed, 0, 0);
  }
  const local = Array.from(trimmed.slice(0, at));
  const domain = trimmed.slice(at + 1);
  const head = local.length <= 1 ? '*' : `${local[0]}***`;
  return `${head}@${domain}`;
}

/**
 * Formats a raw string using the given mask kind (`last4` | `email` | `secret`).
 */
export function formatMonokMaskedValue(
  raw: string,
  kind: MonokMaskedValueKind = 'secret'
): string {
  switch (kind) {
    case 'last4':
      return maskMonokLast4(raw);
    case 'email':
      return maskMonokEmail(raw);
    case 'secret':
      return maskMonokSecret(raw);
  }
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-masked-value>`.
 * Attributes:
 * - `value`: raw string to redact or reveal
 * - `kind`: `"last4"` | `"email"` | `"secret"` (default `"secret"`)
 * - `revealed`: boolean attribute; when present (and not `"false"`), shows raw `value`
 *
 * Non-destructive invariants:
 * - Updates `textContent` only inside an empty `[data-part="display"]` child or empty host.
 * - Preserves existing host child elements when `value` is empty/missing.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokMaskedValueElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'kind', 'revealed'];
  }

  get value(): string {
    return this.getAttribute('value') ?? '';
  }

  set value(next: string) {
    this.setAttribute('value', next);
  }

  get kind(): MonokMaskedValueKind {
    return normalizeKind(this.getAttribute('kind'));
  }

  set kind(next: MonokMaskedValueKind) {
    this.setAttribute('kind', normalizeKind(next));
  }

  get revealed(): boolean {
    return this.hasAttribute('revealed') && this.getAttribute('revealed') !== 'false';
  }

  set revealed(next: boolean) {
    if (next) {
      this.setAttribute('revealed', '');
    } else {
      this.removeAttribute('revealed');
    }
  }

  get displayValue(): string {
    if (!this.value) return '';
    return this.revealed ? this.value : formatMonokMaskedValue(this.value, this.kind);
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private getDisplayTarget(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="display"]');
    return candidate && candidate.closest(MONOK_MASKED_VALUE_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    const kind = this.kind;
    const revealed = this.revealed;
    const raw = this.value;

    this.setAttribute('data-scope', 'masked-value');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-kind', kind);
    this.setAttribute('data-revealed', revealed ? 'true' : 'false');

    if (!raw) {
      this.removeAttribute('data-masked');
      return;
    }

    const display = revealed ? raw : formatMonokMaskedValue(raw, kind);
    this.setAttribute('data-masked', revealed ? 'false' : 'true');

    const target = this.getDisplayTarget();
    if (target) {
      if (target.children.length === 0) {
        target.textContent = display;
      }
      return;
    }

    if (this.children.length === 0) {
      this.textContent = display;
    }
  }
}

export function registerMonokMaskedValue(): boolean {
  return defineCustomElementOnce(MONOK_MASKED_VALUE_TAG, MonokMaskedValueElement);
}
