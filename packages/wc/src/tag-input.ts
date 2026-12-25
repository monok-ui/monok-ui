import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_TAG_INPUT_TAG = 'mk-wc-tag-input';

export interface MonokTagInputChangeDetail {
  tags: string[];
  added?: string[];
  removed?: string;
}

function parseBoolAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  return el.getAttribute(name) !== 'false';
}

function parseMaxTags(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return null;
  return Math.max(0, Math.trunc(parsed));
}

function escapeRegExp(source: string): string {
  return source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function splitTagText(text: string, delimiter: string): string[] {
  const tokens = new Set([',', ';', delimiter]);
  const pattern = Array.from(tokens)
    .filter((token) => token.length > 0)
    .map(escapeRegExp)
    .join('|');
  const splitter = pattern ? new RegExp(`(?:${pattern}|\\r?\\n)+`) : /\r?\n+/;
  return text
    .split(splitter)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-tag-input>`.
 * Strictly non-destructive: keeps the host-provided `<input>` and container
 * intact while adding IME-safe Enter/comma commit, Backspace remove-last,
 * paste delimiter splitting, case-insensitive deduplication, `max-tags`,
 * and `mk-change` CustomEvents with `{ tags }`.
 */
export class MonokTagInputElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'max-tags', 'disabled', 'readonly', 'delimiter', 'allow-duplicates'];
  }

  private attached = false;
  private initialized = false;
  private tagList: string[] = [];
  private boundInput: HTMLInputElement | null = null;

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    // IME composition safety (Safari/Chrome CJK commit emits keyCode 229 or isComposing)
    if (event.isComposing || event.keyCode === 229) return;
    if (this.disabled || this.readOnly) return;

    const input = this.getInput();
    if (!input || event.target !== input) return;

    const delimiter = this.delimiter;

    if (event.key === 'Enter') {
      const raw = input.value;
      if (raw.trim().length === 0) return;
      event.preventDefault();
      const added = this.commitTokens(raw);
      input.value = '';
      if (added.length > 0) {
        this.emitChange({ added });
      }
      return;
    }

    if (event.key === delimiter) {
      event.preventDefault();
      const raw = input.value;
      if (raw.trim().length === 0) return;
      const added = this.commitTokens(raw);
      input.value = '';
      if (added.length > 0) {
        this.emitChange({ added });
      }
      return;
    }

    if (event.key === 'Backspace' && input.value.length === 0 && this.tagList.length > 0) {
      const removed = this.tagList.pop();
      if (removed !== undefined) {
        this.syncState();
        this.emitChange({ removed });
      }
    }
  };

  private readonly handlePaste = (event: ClipboardEvent): void => {
    if (this.disabled || this.readOnly) return;
    const input = this.getInput();
    if (!input || event.target !== input) return;

    const pasted = event.clipboardData?.getData('text') ?? '';
    if (!pasted) return;

    const delimiter = this.delimiter;
    const hasDelimiter =
      pasted.includes('\n') ||
      pasted.includes('\r') ||
      pasted.includes(',') ||
      pasted.includes(';') ||
      (delimiter.length > 0 && pasted.includes(delimiter));

    if (!hasDelimiter) return;

    event.preventDefault();
    const added = this.commitTokens(pasted);
    if (added.length > 0) {
      this.emitChange({ added });
    }
  };

  private readonly handleClick = (event: Event): void => {
    if (this.disabled || this.readOnly) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const removeTrigger = target.closest<HTMLElement>('[data-part="remove"]');
    if (!removeTrigger || removeTrigger.closest(MONOK_TAG_INPUT_TAG) !== this) return;

    const tagEl = removeTrigger.closest<HTMLElement>('[data-part="tag"]');
    const rawValue =
      removeTrigger.getAttribute('data-value') ??
      tagEl?.getAttribute('data-value') ??
      tagEl?.querySelector('[data-part="label"]')?.textContent ??
      '';
    const value = rawValue.trim();
    if (!value) return;
    if (this.removeTag(value)) {
      this.syncState();
    }
  };

  get tags(): string[] {
    return [...this.tagList];
  }

  get maxTags(): number | null {
    return parseMaxTags(this.getAttribute('max-tags'));
  }

  set maxTags(next: number | null) {
    if (next === null || !Number.isFinite(next)) {
      this.removeAttribute('max-tags');
      return;
    }
    this.setAttribute('max-tags', String(Math.max(0, Math.trunc(next))));
  }

  get delimiter(): string {
    const raw = this.getAttribute('delimiter');
    return raw && raw.length > 0 ? raw : ',';
  }

  get disabled(): boolean {
    return parseBoolAttr(this, 'disabled');
  }

  set disabled(next: boolean) {
    if (next) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  get readOnly(): boolean {
    return parseBoolAttr(this, 'readonly');
  }

  set readOnly(next: boolean) {
    if (next) this.setAttribute('readonly', '');
    else this.removeAttribute('readonly');
  }

  get allowDuplicates(): boolean {
    return parseBoolAttr(this, 'allow-duplicates');
  }

  connectedCallback(): void {
    if (!this.initialized) {
      this.initTagsFromDomOrAttr();
      this.initialized = true;
    }
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.attached = true;
    }
    this.bindInputListeners();
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.attached = false;
    }
    this.unbindInputListeners();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (name === 'value') {
      this.tagList = [];
      this.commitTokens(newValue ?? '');
    } else if (name === 'max-tags') {
      const limit = this.maxTags;
      if (limit !== null && this.tagList.length > limit) {
        this.tagList = this.tagList.slice(0, limit);
      }
    }
    this.bindInputListeners();
    this.syncState();
  }

  add(raw: string): boolean {
    const added = this.commitTokens(raw);
    if (added.length === 0) return false;
    this.emitChange({ added });
    return true;
  }

  addMany(text: string): string[] {
    const added = this.commitTokens(text);
    if (added.length > 0) {
      this.emitChange({ added });
    }
    return added;
  }

  removeTag(tag: string): boolean {
    const needle = tag.trim().toLowerCase();
    if (!needle) return false;
    const idx = this.tagList.findIndex((item) => item.toLowerCase() === needle);
    if (idx < 0) return false;
    const [removed] = this.tagList.splice(idx, 1);
    this.syncState();
    this.emitChange({ removed });
    return true;
  }

  removeLast(): string | null {
    if (this.tagList.length === 0) return null;
    const removed = this.tagList.pop() ?? null;
    if (removed !== null) {
      this.syncState();
      this.emitChange({ removed });
    }
    return removed;
  }

  clear(): boolean {
    if (this.tagList.length === 0) return false;
    this.tagList = [];
    this.syncState();
    this.emitChange({});
    return true;
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.bindInputListeners();
    this.syncState();
  }

  private getInput(): HTMLInputElement | null {
    const direct = this.querySelector<HTMLInputElement>('[data-part="input"]');
    if (direct && direct.closest(MONOK_TAG_INPUT_TAG) === this) return direct;
    const fallback = this.querySelector<HTMLInputElement>('input');
    if (fallback && fallback.closest(MONOK_TAG_INPUT_TAG) === this) return fallback;
    return null;
  }

  private bindInputListeners(): void {
    const input = this.getInput();
    if (this.boundInput === input) return;
    this.unbindInputListeners();
    if (input) {
      input.addEventListener('keydown', this.handleKeyDown);
      input.addEventListener('paste', this.handlePaste);
      this.boundInput = input;
    }
  }

  private unbindInputListeners(): void {
    if (!this.boundInput) return;
    this.boundInput.removeEventListener('keydown', this.handleKeyDown);
    this.boundInput.removeEventListener('paste', this.handlePaste);
    this.boundInput = null;
  }

  private initTagsFromDomOrAttr(): void {
    if (this.hasAttribute('value')) {
      this.commitTokens(this.getAttribute('value') ?? '');
      return;
    }
    const existing = Array.from(this.querySelectorAll<HTMLElement>('[data-part="tag"]')).filter(
      (el) => el.closest(MONOK_TAG_INPUT_TAG) === this
    );
    const seed: string[] = [];
    for (const node of existing) {
      const value =
        node.getAttribute('data-value') ??
        node.querySelector('[data-part="label"]')?.textContent ??
        node.textContent ??
        '';
      const trimmed = value.trim();
      if (trimmed) seed.push(trimmed);
    }
    if (seed.length > 0) {
      this.commitTokens(seed.join(this.delimiter));
    }
  }

  private commitTokens(rawText: string): string[] {
    const candidates = splitTagText(rawText, this.delimiter);
    if (candidates.length === 0) return [];

    const limit = this.maxTags;
    const allowDupes = this.allowDuplicates;
    const seen = new Set(this.tagList.map((t) => t.toLowerCase()));
    const added: string[] = [];

    for (const candidate of candidates) {
      if (limit !== null && this.tagList.length >= limit) break;
      const key = candidate.toLowerCase();
      if (!allowDupes && seen.has(key)) continue;
      this.tagList.push(candidate);
      seen.add(key);
      added.push(candidate);
    }

    if (added.length > 0) {
      this.syncState();
    }
    return added;
  }

  private emitChange(extra: { added?: string[]; removed?: string }): void {
    const detail: MonokTagInputChangeDetail = {
      tags: [...this.tagList],
      ...(extra.added && extra.added.length > 0 ? { added: extra.added } : {}),
      ...(extra.removed !== undefined ? { removed: extra.removed } : {}),
    };
    this.dispatchEvent(
      new CustomEvent<MonokTagInputChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail,
      })
    );
  }

  private syncState(): void {
    const limit = this.maxTags;
    const atLimit = limit !== null && this.tagList.length >= limit;
    const disabled = this.disabled;
    const readOnly = this.readOnly;

    this.setAttribute('data-scope', 'tag-input');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-count', String(this.tagList.length));
    this.setAttribute('data-at-limit', String(atLimit));
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-readonly', String(readOnly));

    if (limit !== null) {
      this.setAttribute('data-max-tags', String(limit));
    } else {
      this.removeAttribute('data-max-tags');
    }

    const input = this.getInput();
    if (input) {
      input.disabled = disabled;
      input.readOnly = readOnly;
      if (disabled) {
        input.setAttribute('aria-disabled', 'true');
      } else {
        input.removeAttribute('aria-disabled');
      }
      if (atLimit) {
        input.setAttribute('data-at-limit', 'true');
      } else {
        input.removeAttribute('data-at-limit');
      }
    }
  }
}

export function registerMonokTagInput(): boolean {
  return defineCustomElementOnce(MONOK_TAG_INPUT_TAG, MonokTagInputElement);
}
