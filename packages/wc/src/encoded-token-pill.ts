import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_ENCODED_TOKEN_PILL_TAG = 'mk-wc-encoded-token-pill';

export type MonokEncodedTokenMode = 'encode' | 'decode';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const INV = new Int16Array(128).fill(-1);
for (let i = 0; i < ALPHABET.length; i += 1) {
  INV[ALPHABET.charCodeAt(i)] = i;
}

function stringToUtf8Bytes(str: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < str.length; i += 1) {
    let cp = str.charCodeAt(i);
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        cp = 0x10000 + ((cp - 0xd800) << 10) + (next - 0xdc00);
        i += 1;
      }
    }
    if (cp <= 0x7f) {
      bytes.push(cp);
    } else if (cp <= 0x7ff) {
      bytes.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    } else if (cp <= 0xffff) {
      bytes.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      bytes.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f)
      );
    }
  }
  return bytes;
}

function utf8BytesToString(bytes: number[]): string | null {
  let out = '';
  for (let i = 0; i < bytes.length; ) {
    const b0 = bytes[i++]!;
    if (b0 <= 0x7f) {
      out += String.fromCharCode(b0);
    } else if ((b0 & 0xe0) === 0xc0) {
      if (i >= bytes.length) return null;
      const b1 = bytes[i++]!;
      out += String.fromCharCode(((b0 & 0x1f) << 6) | (b1 & 0x3f));
    } else if ((b0 & 0xf0) === 0xe0) {
      if (i + 1 >= bytes.length) return null;
      const b1 = bytes[i++]!;
      const b2 = bytes[i++]!;
      out += String.fromCharCode(((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f));
    } else if ((b0 & 0xf8) === 0xf0) {
      if (i + 2 >= bytes.length) return null;
      const b1 = bytes[i++]!;
      const b2 = bytes[i++]!;
      const b3 = bytes[i++]!;
      const cp =
        (((b0 & 0x07) << 18) | ((b1 & 0x3f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f)) - 0x10000;
      out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
    } else {
      return null;
    }
  }
  return out;
}

/**
 * Pure zero-Buffer RFC 4648 Section 5 Base64URL UTF-8 encoder.
 * Matches `packages/core/src/machines/base64-url.ts`.
 */
export function encodeMonokBase64UrlUtf8(raw: string): string {
  const bytes = stringToUtf8Bytes(raw);
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]!;
    const hasB1 = i + 1 < bytes.length;
    const hasB2 = i + 2 < bytes.length;
    const b1 = hasB1 ? bytes[i + 1]! : 0;
    const b2 = hasB2 ? bytes[i + 2]! : 0;
    const n = (b0 << 16) | (b1 << 8) | b2;
    out += ALPHABET[(n >> 18) & 63];
    out += ALPHABET[(n >> 12) & 63];
    if (hasB1) out += ALPHABET[(n >> 6) & 63];
    if (hasB2) out += ALPHABET[n & 63];
  }
  return out;
}

/**
 * Pure zero-Buffer RFC 4648 Section 5 Base64URL UTF-8 decoder.
 * Matches `packages/core/src/machines/base64-url.ts`.
 */
export function decodeMonokBase64UrlUtf8(encoded: string): string | null {
  const clean = encoded.replace(/=+$/, '');
  if (clean.length === 0) return '';
  if (clean.length % 4 === 1) return null;
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = clean.charCodeAt(i);
    const c1 = clean.charCodeAt(i + 1);
    const c2 = i + 2 < clean.length ? clean.charCodeAt(i + 2) : -1;
    const c3 = i + 3 < clean.length ? clean.charCodeAt(i + 3) : -1;
    if (c0 >= 128 || c1 >= 128 || (c2 >= 0 && c2 >= 128) || (c3 >= 0 && c3 >= 128)) return null;
    const v0 = INV[c0]!;
    const v1 = INV[c1]!;
    const v2 = c2 >= 0 ? INV[c2]! : 0;
    const v3 = c3 >= 0 ? INV[c3]! : 0;
    if (v0 < 0 || v1 < 0 || (c2 >= 0 && v2 < 0) || (c3 >= 0 && v3 < 0)) return null;
    const n = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3;
    bytes.push((n >> 16) & 0xff);
    if (c2 >= 0) bytes.push((n >> 8) & 0xff);
    if (c3 >= 0) bytes.push(n & 0xff);
  }
  return utf8BytesToString(bytes);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-encoded-token-pill>`.
 * Attributes:
 * - `value`: UTF-8 plaintext (when `mode="encode"`) or Base64URL token (when `mode="decode"`)
 * - `mode`: `"encode"` (default) | `"decode"`
 * - `label`: optional key prefix
 *
 * Non-destructive invariants:
 * - Never clears `innerHTML`, moves, wraps, or deletes framework-owned child DOM nodes.
 * - Writes formatted output only into an empty/auto-written `[data-part="value"]` or empty/auto-written host.
 * - Preserves hand-authored `aria-label` and `title`.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokEncodedTokenPillElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'mode', 'label'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoKey: string | null = null;
  private lastAutoValue: string | null = null;
  private lastAutoHost: string | null = null;

  get value(): string {
    return this.getAttribute('value') ?? '';
  }

  set value(next: string) {
    this.setAttribute('value', next);
  }

  get mode(): MonokEncodedTokenMode {
    return this.getAttribute('mode')?.trim().toLowerCase() === 'decode' ? 'decode' : 'encode';
  }

  set mode(next: MonokEncodedTokenMode) {
    this.setAttribute('mode', next);
  }

  get output(): string | null {
    if (!this.hasAttribute('value')) return null;
    return this.mode === 'decode'
      ? decodeMonokBase64UrlUtf8(this.value)
      : encodeMonokBase64UrlUtf8(this.value);
  }

  get isValid(): boolean {
    if (!this.hasAttribute('value')) return false;
    return this.output !== null;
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
    return candidate && candidate.closest(MONOK_ENCODED_TOKEN_PILL_TAG) === this
      ? candidate
      : null;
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
    this.setAttribute('data-scope', 'encoded-token-pill');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }

    const mode = this.mode;
    const label = this.getAttribute('label')?.trim() ?? '';
    this.setAttribute('data-mode', mode);

    const keyPart = this.getPart('key');
    if (keyPart && label) {
      this.lastAutoKey = this.writeAutoPart(keyPart, label, this.lastAutoKey);
    } else if (keyPart && this.lastAutoKey !== null && keyPart.textContent === this.lastAutoKey) {
      keyPart.textContent = '';
      this.lastAutoKey = null;
    }

    if (!this.hasAttribute('value')) {
      this.removeAttribute('data-valid');
      this.removeAttribute('data-output');
      this.setAttribute('data-empty', 'true');
      this.lastAutoAriaLabel = this.setAutoAttr('aria-label', null, this.lastAutoAriaLabel);
      this.lastAutoTitle = this.setAutoAttr('title', null, this.lastAutoTitle);
      return;
    }

    const raw = this.value;
    const result =
      mode === 'decode' ? decodeMonokBase64UrlUtf8(raw) : encodeMonokBase64UrlUtf8(raw);
    const valid = result !== null;
    const display = valid ? result : 'Invalid Base64URL';
    const prefix = label ? `${label}: ` : '';
    const ariaText = valid
      ? `${prefix}${mode === 'encode' ? 'Encoded' : 'Decoded'} token ${result}`
      : `${prefix}Invalid Base64URL token`;

    this.setAttribute('data-empty', raw.length === 0 ? 'true' : 'false');
    this.setAttribute('data-valid', valid ? 'true' : 'false');
    if (valid) {
      this.setAttribute('data-output', result);
    } else {
      this.removeAttribute('data-output');
    }

    this.lastAutoAriaLabel = this.setAutoAttr('aria-label', ariaText, this.lastAutoAriaLabel);
    this.lastAutoTitle = this.setAutoAttr('title', valid ? result : display, this.lastAutoTitle);

    const valuePart = this.getPart('value');
    if (valuePart) {
      this.lastAutoValue = this.writeAutoPart(valuePart, display, this.lastAutoValue);
    } else if (
      this.children.length === 0 &&
      (this.textContent === '' || this.textContent === this.lastAutoHost)
    ) {
      this.textContent = display;
      this.lastAutoHost = display;
    }
  }
}

export function registerMonokEncodedTokenPill(): boolean {
  return defineCustomElementOnce(MONOK_ENCODED_TOKEN_PILL_TAG, MonokEncodedTokenPillElement);
}
