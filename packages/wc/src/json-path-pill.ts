import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_JSON_PATH_PILL_TAG = 'mk-wc-json-path-pill';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const INVALID_TILDE_RE = /~(?![01])/;

/**
 * Escapes a single RFC 6901 JSON Pointer reference token (`~` -> `~0`, `/` -> `~1`).
 */
export function escapeMonokJsonPointerToken(token: string): string {
  return token.replace(/~/g, '~0').replace(/\//g, '~1');
}

/**
 * Strictly unescapes a single RFC 6901 JSON Pointer reference token.
 * Replaces `~1` -> `/` BEFORE `~0` -> `~` so `~01` decodes accurately to `~1`.
 * Returns `null` when an invalid unescaped `~` sequence (e.g. `~2` or trailing `~`) is encountered.
 */
export function unescapeMonokJsonPointerToken(token: string): string | null {
  if (INVALID_TILDE_RE.test(token)) return null;
  return token.replace(/~1/g, '/').replace(/~0/g, '~');
}

/**
 * Zero-DOM ES2022 RFC 6901 JSON Pointer parser with invalid-tilde and prototype-pollution rejection.
 * Matches `packages/core/src/machines/json-pointer.ts` and adds strict RFC 6901 `~` escape checking.
 */
export function parseMonokJsonPointer(pointer: string): string[] | null {
  if (pointer === '') return [];
  if (!pointer.startsWith('/')) return null;
  const rawTokens = pointer.slice(1).split('/');
  const tokens: string[] = [];
  for (const rawToken of rawTokens) {
    const decoded = unescapeMonokJsonPointerToken(rawToken);
    if (decoded === null) return null;
    if (FORBIDDEN_KEYS.has(decoded)) return null;
    tokens.push(decoded);
  }
  return tokens;
}

/**
 * Formats a parsed RFC 6901 JSON Pointer into a readable breadcrumb string.
 * Returns `'(root)'` for the empty root document pointer `""`, and `null` for invalid pointers.
 */
export function formatMonokJsonPointer(pointer: string, separator = ' › '): string | null {
  const tokens = parseMonokJsonPointer(pointer);
  if (tokens === null) return null;
  if (tokens.length === 0) return '(root)';
  return tokens.join(separator);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-json-path-pill>`.
 * Attributes:
 * - `pointer`: RFC 6901 JSON Pointer string (e.g. `"/users/0/a~1b"` or `""` for root)
 * - `separator`: display join string between segments (default `" › "`)
 *
 * Non-destructive invariants:
 * - Never clears `innerHTML`, moves, wraps, or deletes framework-owned child DOM nodes.
 * - Writes formatted text only into an empty/auto-written `[data-part="label"]` or empty/auto-written host.
 * - Preserves hand-authored `aria-label` and `title`.
 * - Preserves host child content when `pointer` attribute is absent.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokJsonPathPillElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['pointer', 'separator'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoTitle: string | null = null;
  private lastAutoLabel: string | null = null;
  private lastAutoHost: string | null = null;

  get pointer(): string {
    return this.getAttribute('pointer') ?? '';
  }

  set pointer(next: string) {
    this.setAttribute('pointer', next);
  }

  get separator(): string {
    return this.getAttribute('separator') ?? ' › ';
  }

  set separator(next: string) {
    this.setAttribute('separator', next);
  }

  get tokens(): string[] | null {
    if (!this.hasAttribute('pointer')) return null;
    return parseMonokJsonPointer(this.pointer);
  }

  get isValid(): boolean {
    if (!this.hasAttribute('pointer')) return false;
    return parseMonokJsonPointer(this.pointer) !== null;
  }

  get formatted(): string {
    if (!this.hasAttribute('pointer')) return '';
    return formatMonokJsonPointer(this.pointer, this.separator) ?? '';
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
    return candidate && candidate.closest(MONOK_JSON_PATH_PILL_TAG) === this ? candidate : null;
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

  private writeAutoText(display: string): void {
    const labelTarget = this.getPart('label');
    if (labelTarget) {
      if (
        labelTarget.children.length === 0 &&
        (labelTarget.textContent === '' || labelTarget.textContent === this.lastAutoLabel)
      ) {
        labelTarget.textContent = display;
        this.lastAutoLabel = display;
      }
      return;
    }

    if (
      this.children.length === 0 &&
      (this.textContent === '' || this.textContent === this.lastAutoHost)
    ) {
      this.textContent = display;
      this.lastAutoHost = display;
    }
  }

  private syncState(): void {
    this.setAttribute('data-scope', 'json-path-pill');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }

    if (!this.hasAttribute('pointer')) {
      this.removeAttribute('data-valid');
      this.removeAttribute('data-root');
      this.removeAttribute('data-depth');
      this.removeAttribute('data-formatted');
      this.setAttribute('data-empty', 'true');
      this.lastAutoAriaLabel = this.setAutoAttr('aria-label', null, this.lastAutoAriaLabel);
      this.lastAutoTitle = this.setAutoAttr('title', null, this.lastAutoTitle);
      return;
    }

    const raw = this.pointer;
    const tokens = parseMonokJsonPointer(raw);

    if (tokens === null) {
      this.setAttribute('data-valid', 'false');
      this.setAttribute('data-root', 'false');
      this.setAttribute('data-depth', '0');
      this.setAttribute('data-empty', 'false');
      this.removeAttribute('data-formatted');
      this.lastAutoAriaLabel = this.setAutoAttr(
        'aria-label',
        `Invalid JSON Pointer ${raw}`,
        this.lastAutoAriaLabel
      );
      this.lastAutoTitle = this.setAutoAttr('title', raw, this.lastAutoTitle);
      this.writeAutoText(raw);
      return;
    }

    const isRoot = tokens.length === 0;
    const display = isRoot ? '(root)' : tokens.join(this.separator);
    const ariaText = isRoot ? 'JSON Pointer root' : `JSON Pointer ${tokens.join(', ')}`;

    this.setAttribute('data-valid', 'true');
    this.setAttribute('data-root', isRoot ? 'true' : 'false');
    this.setAttribute('data-depth', String(tokens.length));
    this.setAttribute('data-empty', 'false');
    this.setAttribute('data-formatted', display);
    this.lastAutoAriaLabel = this.setAutoAttr('aria-label', ariaText, this.lastAutoAriaLabel);
    this.lastAutoTitle = this.setAutoAttr('title', isRoot ? '(root)' : raw, this.lastAutoTitle);
    this.writeAutoText(display);
  }
}

export function registerMonokJsonPathPill(): boolean {
  return defineCustomElementOnce(MONOK_JSON_PATH_PILL_TAG, MonokJsonPathPillElement);
}
