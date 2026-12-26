import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_SLUG_PREVIEW_TAG = 'mk-wc-slug-preview';

const WINDOWS_RESERVED = new Set([
  'con', 'prn', 'aux', 'nul',
  'com1', 'com2', 'com3', 'com4', 'com5', 'com6', 'com7', 'com8', 'com9',
  'lpt1', 'lpt2', 'lpt3', 'lpt4', 'lpt5', 'lpt6', 'lpt7', 'lpt8', 'lpt9',
]);

/**
 * Pure zero-DOM URL slug generator matching `packages/core/src/machines/slug-utils.ts`.
 */
export function slugifyMonok(raw: string, maxLength = 64): string {
  const cap = Number.isFinite(maxLength) ? Math.max(1, Math.floor(maxLength)) : 64;
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, cap)
    .replace(/-+$/g, '');
}

/**
 * Pure zero-DOM cross-OS safe filename sanitizer matching `packages/core/src/machines/slug-utils.ts`.
 */
export function sanitizeMonokFilename(raw: string, fallback = 'export'): string {
  let cleaned = raw
    .trim()
    .replace(/[/\\:*?"<>|\u0000-\u001f\u007f]/g, '')
    .replace(/[. ]+$/g, '');
  if (!cleaned) cleaned = fallback;
  const stem = cleaned.split('.')[0]?.toLowerCase() ?? '';
  if (WINDOWS_RESERVED.has(stem)) cleaned = `_${cleaned}`;
  return cleaned.length > 120 ? cleaned.slice(0, 120) : cleaned;
}

/**
 * Formats a prefixed URL slug preview, returning an empty string when no slug characters remain.
 */
export function formatMonokSlugPreview(
  source: string,
  prefix = '/',
  maxLength = 64
): string {
  const slug = slugifyMonok(source, maxLength);
  if (!slug) return '';
  return `${prefix}${slug}`;
}

function parseMaxLength(raw: string | number | null): number {
  if (raw === null || raw === '') return 64;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(parsed)) return 64;
  return Math.max(1, Math.floor(parsed));
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-slug-preview>`.
 * Attributes:
 * - `source`: raw title/label string to slugify
 * - `prefix`: leading path segment (default `"/"`; explicit `prefix=""` omits the prefix)
 * - `max-length`: maximum slug length (default `"64"`, clamped to `>= 1`)
 *
 * Non-destructive invariants:
 * - Updates `textContent` only inside an empty `[data-part="value"]` child or empty host.
 * - Preserves existing host child elements when `source` is empty/missing.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokSlugPreviewElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['source', 'prefix', 'max-length'];
  }

  get source(): string {
    return this.getAttribute('source') ?? '';
  }

  set source(next: string) {
    this.setAttribute('source', next);
  }

  get prefix(): string {
    return this.hasAttribute('prefix') ? (this.getAttribute('prefix') ?? '') : '/';
  }

  set prefix(next: string) {
    this.setAttribute('prefix', next);
  }

  get maxLength(): number {
    return parseMaxLength(this.getAttribute('max-length'));
  }

  set maxLength(next: number) {
    this.setAttribute('max-length', String(parseMaxLength(next)));
  }

  get slug(): string {
    return slugifyMonok(this.source, this.maxLength);
  }

  get preview(): string {
    return formatMonokSlugPreview(this.source, this.prefix, this.maxLength);
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private getValueTarget(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="value"]');
    return candidate && candidate.closest(MONOK_SLUG_PREVIEW_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    const raw = this.source;
    const prefix = this.prefix;
    const maxLength = this.maxLength;

    this.setAttribute('data-scope', 'slug-preview');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-prefix', prefix);
    this.setAttribute('data-max-length', String(maxLength));

    if (!raw) {
      this.removeAttribute('data-slug');
      this.removeAttribute('data-preview');
      this.setAttribute('data-empty', 'true');
      return;
    }

    const slug = slugifyMonok(raw, maxLength);
    const preview = slug ? `${prefix}${slug}` : '';

    this.setAttribute('data-slug', slug);
    this.setAttribute('data-preview', preview);
    this.setAttribute('data-empty', slug ? 'false' : 'true');

    const target = this.getValueTarget();
    if (target) {
      if (target.children.length === 0) {
        target.textContent = preview;
      }
      return;
    }

    if (this.children.length === 0) {
      this.textContent = preview;
    }
  }
}

export function registerMonokSlugPreview(): boolean {
  return defineCustomElementOnce(MONOK_SLUG_PREVIEW_TAG, MonokSlugPreviewElement);
}
