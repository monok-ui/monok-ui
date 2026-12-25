export type HotkeyPlatform = 'mac' | 'other';

export interface ParsedHotkey {
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
  key: string;
  /** Canonical normalized chord string, e.g. `"Mod+Shift+K"`. */
  canonical: string;
}

export interface HotkeyEventLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  isComposing?: boolean;
  keyCode?: number;
}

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

function normalizeKeyToken(raw: string): string {
  const lower = raw.toLowerCase();
  if (KEY_ALIASES[lower]) return KEY_ALIASES[lower]!;
  if (raw.length === 1) return raw.toUpperCase();
  return raw;
}

/**
 * Parses a hotkey descriptor such as `"Mod+K"`, `"mod+shift+z"`, or `"Escape"`
 * into a strict canonical structure supporting cross-platform `Mod` resolution.
 */
export function parseHotkey(descriptor: string): ParsedHotkey {
  const tokens = descriptor
    .split('+')
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    throw new Error(`Invalid empty hotkey descriptor: "${descriptor}"`);
  }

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

  if (!keyToken) {
    throw new Error(`Hotkey descriptor is missing a primary key: "${descriptor}"`);
  }

  const key = normalizeKeyToken(keyToken);
  const parts: string[] = [];
  if (mod) parts.push('Mod');
  if (ctrl) parts.push('Ctrl');
  if (meta) parts.push('Meta');
  if (alt) parts.push('Alt');
  if (shift) parts.push('Shift');
  parts.push(key === ' ' ? 'Space' : key);

  return {
    mod,
    ctrl,
    meta,
    alt,
    shift,
    key,
    canonical: parts.join('+'),
  };
}

/**
 * Checks whether a keyboard event strictly matches a parsed hotkey chord.
 * Always rejects active CJK IME composition events (`isComposing` or `keyCode === 229`).
 */
export function matchesHotkey(
  hotkey: string | ParsedHotkey,
  event: HotkeyEventLike,
  platform: HotkeyPlatform = 'other'
): boolean {
  if (event.isComposing || event.keyCode === 229) return false;
  const parsed = typeof hotkey === 'string' ? parseHotkey(hotkey) : hotkey;

  const expectMeta = parsed.meta || (parsed.mod && platform === 'mac');
  const expectCtrl = parsed.ctrl || (parsed.mod && platform !== 'mac');

  if (Boolean(event.metaKey) !== expectMeta) return false;
  if (Boolean(event.ctrlKey) !== expectCtrl) return false;
  if (Boolean(event.altKey) !== parsed.alt) return false;
  if (Boolean(event.shiftKey) !== parsed.shift) return false;

  const eventKey = normalizeKeyToken(event.key);
  return eventKey === parsed.key;
}

/**
 * Formats a hotkey descriptor for crisp `<kbd>` UI display (`⌘⇧K` on macOS, `Ctrl+Shift+K` elsewhere).
 */
export function formatHotkeyDisplay(
  hotkey: string | ParsedHotkey,
  platform: HotkeyPlatform = 'other'
): string {
  const parsed = typeof hotkey === 'string' ? parseHotkey(hotkey) : hotkey;
  if (platform === 'mac') {
    const parts: string[] = [];
    if (parsed.ctrl) parts.push('⌃');
    if (parsed.alt) parts.push('⌥');
    if (parsed.shift) parts.push('⇧');
    if (parsed.mod || parsed.meta) parts.push('⌘');
    parts.push(DISPLAY_SYMBOLS_MAC[parsed.key] ?? parsed.key);
    return parts.join('');
  }

  const parts: string[] = [];
  if (parsed.mod || parsed.ctrl) parts.push('Ctrl');
  if (parsed.meta) parts.push('Meta');
  if (parsed.alt) parts.push('Alt');
  if (parsed.shift) parts.push('Shift');
  parts.push(parsed.key === ' ' ? 'Space' : DISPLAY_SYMBOLS_MAC[parsed.key] ?? parsed.key);
  return parts.join('+');
}

export interface KeyStateTracker {
  press(key: string): ReadonlySet<string>;
  release(key: string): ReadonlySet<string>;
  reset(): ReadonlySet<string>;
  isPressed(key: string): boolean;
  getPressed(): ReadonlySet<string>;
}

/**
 * Zero-DOM held-key tracker mitigating macOS `Meta` release quirks:
 * releasing `Meta` clears non-modifier keys whose `keyup` browsers drop.
 */
export function createKeyStateTracker(): KeyStateTracker {
  const pressed = new Set<string>();
  const MODIFIERS = new Set(['Meta', 'Control', 'Alt', 'Shift']);

  return {
    press(rawKey: string) {
      pressed.add(normalizeKeyToken(rawKey));
      return pressed;
    },
    release(rawKey: string) {
      const key = normalizeKeyToken(rawKey);
      pressed.delete(key);
      if (key === 'Meta') {
        for (const held of [...pressed]) {
          if (!MODIFIERS.has(held)) {
            pressed.delete(held);
          }
        }
      }
      return pressed;
    },
    reset() {
      pressed.clear();
      return pressed;
    },
    isPressed(rawKey: string) {
      return pressed.has(normalizeKeyToken(rawKey));
    },
    getPressed() {
      return pressed;
    },
  };
}
