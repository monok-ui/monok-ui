import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_SHORTCUT_CHORD_TAG = 'mk-wc-shortcut-chord';

export type MonokShortcutChordPlatform = 'mac' | 'other';

const KEY_ALIASES: Record<string, string> = {
  esc: 'Escape',
  escape: 'Escape',
  enter: 'Enter',
  return: 'Enter',
  space: ' ',
  spacebar: ' ',
  tab: 'Tab',
  backspace: 'Backspace',
  delete: 'Delete',
  del: 'Delete',
  arrowup: 'ArrowUp',
  up: 'ArrowUp',
  arrowdown: 'ArrowDown',
  down: 'ArrowDown',
  arrowleft: 'ArrowLeft',
  left: 'ArrowLeft',
  arrowright: 'ArrowRight',
  right: 'ArrowRight',
};

const DISPLAY_SYMBOLS_MAC: Record<string, string> = {
  Escape: 'Esc',
  Enter: '↵',
  Backspace: '⌫',
  Delete: '⌦',
  Tab: '⇥',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  ' ': 'Space',
};

function normalizePlatform(raw: string | null): MonokShortcutChordPlatform {
  return raw === 'mac' ? 'mac' : 'other';
}

function normalizeKeyToken(raw: string): string {
  const lower = raw.toLowerCase();
  if (KEY_ALIASES[lower]) return KEY_ALIASES[lower]!;
  if (raw.length === 1) return raw.toUpperCase();
  return raw;
}

/**
 * Formats a chord string (e.g. `Mod+Shift+K`) into platform-specific notation
 * (`⇧⌘K` on `mac`, `Ctrl+Shift+K` on `other`).
 */
export function formatMonokShortcutChord(
  chord: string,
  platform: MonokShortcutChordPlatform = 'other'
): string {
  const tokens = chord
    .split('+')
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) return '';

  let mod = false;
  let ctrl = false;
  let meta = false;
  let alt = false;
  let shift = false;
  let keyToken = '';

  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (lower === 'mod' || lower === 'cmdorctrl' || lower === 'commandorcontrol') {
      mod = true;
    } else if (lower === 'ctrl' || lower === 'control') {
      ctrl = true;
    } else if (lower === 'meta' || lower === 'cmd' || lower === 'command' || lower === 'super') {
      meta = true;
    } else if (lower === 'alt' || lower === 'option' || lower === 'opt') {
      alt = true;
    } else if (lower === 'shift') {
      shift = true;
    } else {
      keyToken = token;
    }
  }

  if (!keyToken) return '';
  const key = normalizeKeyToken(keyToken);

  if (platform === 'mac') {
    const parts: string[] = [];
    if (ctrl) parts.push('⌃');
    if (alt) parts.push('⌥');
    if (shift) parts.push('⇧');
    if (mod || meta) parts.push('⌘');
    parts.push(DISPLAY_SYMBOLS_MAC[key] ?? key);
    return parts.join('');
  }

  const parts: string[] = [];
  if (mod || ctrl) parts.push('Ctrl');
  if (meta) parts.push('Meta');
  if (alt) parts.push('Alt');
  if (shift) parts.push('Shift');
  parts.push(key === ' ' ? 'Space' : key === 'Escape' ? 'Esc' : key);
  return parts.join('+');
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-shortcut-chord>`.
 * Formats a `chord` attribute (e.g. `Mod+Shift+K`) into platform-specific
 * keycap symbols (`⇧⌘K` on `mac`, `Ctrl+Shift+K` on `other`) non-destructively
 * inside `[data-part="label"]` or empty host fallback, with disconnected
 * `attributeChangedCallback` guard.
 */
export class MonokShortcutChordElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['chord', 'platform'];
  }

  get chord(): string {
    return this.getAttribute('chord') ?? '';
  }

  set chord(next: string) {
    this.setAttribute('chord', next);
  }

  get platform(): MonokShortcutChordPlatform {
    return normalizePlatform(this.getAttribute('platform'));
  }

  set platform(next: MonokShortcutChordPlatform) {
    this.setAttribute('platform', normalizePlatform(next));
  }

  get formatted(): string {
    return formatMonokShortcutChord(this.chord, this.platform);
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private getLabelTarget(): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>('[data-part="label"]');
    return candidate && candidate.closest(MONOK_SHORTCUT_CHORD_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    const platform = this.platform;
    const chord = this.chord;
    const formatted = formatMonokShortcutChord(chord, platform);

    this.setAttribute('data-scope', 'shortcut-chord');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-platform', platform);
    if (chord) {
      this.setAttribute('data-chord', chord);
    } else {
      this.removeAttribute('data-chord');
    }

    if (!formatted) {
      this.removeAttribute('data-formatted');
      return;
    }

    this.setAttribute('data-formatted', formatted);
    const labelTarget = this.getLabelTarget();
    if (labelTarget) {
      if (labelTarget.children.length === 0) {
        labelTarget.textContent = formatted;
      }
      return;
    }
    if (this.children.length === 0) {
      this.textContent = formatted;
    }
  }
}

export function registerMonokShortcutChord(): boolean {
  return defineCustomElementOnce(MONOK_SHORTCUT_CHORD_TAG, MonokShortcutChordElement);
}
