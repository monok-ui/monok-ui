import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_KBD_SHORTCUT_TAG = 'mk-wc-kbd-shortcut';

export type MonokKbdPlatform = 'mac' | 'other';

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

function normalizePlatform(raw: string | null): MonokKbdPlatform {
  return raw === 'mac' ? 'mac' : 'other';
}

function normalizeKeyToken(raw: string): string {
  const lower = raw.toLowerCase();
  if (KEY_ALIASES[lower]) return KEY_ALIASES[lower]!;
  if (raw.length === 1) return raw.toUpperCase();
  return raw;
}

function formatHotkey(descriptor: string, platform: MonokKbdPlatform): string {
  const tokens = descriptor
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
  parts.push(key === ' ' ? 'Space' : DISPLAY_SYMBOLS_MAC[key] ?? key);
  return parts.join('+');
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-kbd-shortcut>`.
 * Formats a `hotkey` chord (e.g. `Mod+Shift+K`) into platform-specific symbols
 * (`⇧⌘K` on `mac`, `Ctrl+Shift+K` on `other`) inside `[data-part="label"]` or
 * an empty host without destroying existing child elements.
 */
export class MonokKbdShortcutElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['hotkey', 'platform'];
  }

  get hotkey(): string {
    return this.getAttribute('hotkey') ?? '';
  }

  set hotkey(next: string) {
    this.setAttribute('hotkey', next);
  }

  get platform(): MonokKbdPlatform {
    return normalizePlatform(this.getAttribute('platform'));
  }

  set platform(next: MonokKbdPlatform) {
    this.setAttribute('platform', normalizePlatform(next));
  }

  get formatted(): string {
    return formatHotkey(this.hotkey, this.platform);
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
    return candidate && candidate.closest(MONOK_KBD_SHORTCUT_TAG) === this ? candidate : null;
  }

  private syncState(): void {
    const platform = this.platform;
    const hotkey = this.hotkey;
    const formatted = formatHotkey(hotkey, platform);

    this.setAttribute('data-scope', 'kbd-shortcut');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-platform', platform);
    if (hotkey) {
      this.setAttribute('data-hotkey', hotkey);
    } else {
      this.removeAttribute('data-hotkey');
    }

    if (!formatted) return;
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

export function registerMonokKbdShortcut(): boolean {
  return defineCustomElementOnce(MONOK_KBD_SHORTCUT_TAG, MonokKbdShortcutElement);
}
