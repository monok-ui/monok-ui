import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_SHORTCUT_RECORDER_TAG = 'mk-wc-shortcut-recorder';

export type MonokShortcutPlatform = 'mac' | 'other';

export interface MonokShortcutChangeDetail {
  binding: string;
  displayLabel: string;
}

export interface MonokShortcutConflictDetail {
  binding: string;
  displayLabel: string;
  reserved: string;
}

const BARE_MODIFIER_KEYS = new Set([
  'shift',
  'control',
  'ctrl',
  'alt',
  'option',
  'meta',
  'os',
  'altgraph',
  'capslock',
  'numlock',
  'scrolllock',
  'dead',
  'process',
  'unidentified',
]);

const KEY_ALIASES: Record<string, string> = {
  esc: 'Escape',
  escape: 'Escape',
  enter: 'Enter',
  return: 'Enter',
  space: 'Space',
  spacebar: 'Space',
  ' ': 'Space',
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
  Space: 'Space',
};

interface ParsedChord {
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
  key: string;
}

function normalizePlatform(raw: string | null): MonokShortcutPlatform {
  return raw === 'mac' ? 'mac' : 'other';
}

function normalizeKeyToken(raw: string): string {
  const lower = raw.toLowerCase();
  if (KEY_ALIASES[lower]) return KEY_ALIASES[lower]!;
  if (raw.length === 1) return raw.toUpperCase();
  return raw;
}

function parseBinding(descriptor: string): ParsedChord | null {
  const tokens = descriptor
    .split('+')
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) return null;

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

  if (!keyToken) return null;
  const key = normalizeKeyToken(keyToken);
  if (BARE_MODIFIER_KEYS.has(key.toLowerCase())) return null;
  return { mod, ctrl, meta, alt, shift, key };
}

function canonicalBindingFromChord(chord: ParsedChord): string {
  const parts: string[] = [];
  if (chord.mod) parts.push('Mod');
  if (chord.ctrl) parts.push('Ctrl');
  if (chord.meta) parts.push('Meta');
  if (chord.alt) parts.push('Alt');
  if (chord.shift) parts.push('Shift');
  parts.push(chord.key);
  return parts.join('+');
}

function platformKeySignature(chord: ParsedChord, platform: MonokShortcutPlatform): string {
  const ctrl = chord.ctrl || (chord.mod && platform !== 'mac');
  const meta = chord.meta || (chord.mod && platform === 'mac');
  const parts: string[] = [];
  if (ctrl) parts.push('Ctrl');
  if (meta) parts.push('Meta');
  if (chord.alt) parts.push('Alt');
  if (chord.shift) parts.push('Shift');
  parts.push(chord.key);
  return parts.join('+');
}

export function normalizeMonokShortcutBinding(raw: string): string {
  const parsed = parseBinding(raw);
  return parsed ? canonicalBindingFromChord(parsed) : '';
}

export function formatMonokShortcutDisplay(
  binding: string,
  platform: MonokShortcutPlatform = 'other'
): string {
  const parsed = parseBinding(binding);
  if (!parsed) return '';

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
  parts.push(DISPLAY_SYMBOLS_MAC[parsed.key] ?? parsed.key);
  return parts.join('+');
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-shortcut-recorder>`.
 * Strictly non-destructive enhancer for `[data-part="trigger"]` and `[data-part="conflict"]`.
 * Supports attributes `binding`, `reserved` (comma-separated), `platform="mac|other"`,
 * `disabled`, `placeholder`, and `label`. IME-safe (`isComposing || keyCode === 229`),
 * ignores bare modifiers, cancels on bare `Escape`, clears on bare `Backspace`/`Delete`,
 * detects reserved conflicts (`mk-conflict`), emits `mk-change` `{ binding, displayLabel }`,
 * and guards disconnected `attributeChangedCallback`.
 */
export class MonokShortcutRecorderElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['binding', 'reserved', 'platform', 'disabled', 'placeholder', 'label'];
  }

  private attached = false;
  private reflecting = false;
  private isRecording = false;
  private conflictBinding: string | null = null;
  private conflictMessage = '';

  get binding(): string {
    return normalizeMonokShortcutBinding(this.getAttribute('binding') ?? '');
  }

  set binding(next: string) {
    const normalized = normalizeMonokShortcutBinding(next);
    if (normalized) {
      this.setAttribute('binding', normalized);
    } else {
      this.removeAttribute('binding');
    }
  }

  get reserved(): string[] {
    const raw = this.getAttribute('reserved') ?? '';
    return raw
      .split(',')
      .map((entry) => normalizeMonokShortcutBinding(entry))
      .filter(Boolean);
  }

  set reserved(list: string[]) {
    const normalized = list
      .map((entry) => normalizeMonokShortcutBinding(entry))
      .filter(Boolean)
      .join(',');
    if (normalized) {
      this.setAttribute('reserved', normalized);
    } else {
      this.removeAttribute('reserved');
    }
  }

  get platform(): MonokShortcutPlatform {
    return normalizePlatform(this.getAttribute('platform'));
  }

  set platform(next: MonokShortcutPlatform) {
    this.setAttribute('platform', normalizePlatform(next));
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled') && this.getAttribute('disabled') !== 'false';
  }

  set disabled(next: boolean) {
    if (next) {
      this.setAttribute('disabled', '');
    } else {
      this.removeAttribute('disabled');
    }
  }

  get recording(): boolean {
    return this.isRecording;
  }

  get conflict(): string | null {
    return this.conflictBinding;
  }

  get displayLabel(): string {
    return formatMonokShortcutDisplay(this.binding, this.platform);
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('focusout', this.handleFocusOut);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    this.isRecording = false;
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('focusout', this.handleFocusOut);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (this.reflecting) return;

    if (name === 'disabled' && this.disabled) {
      this.isRecording = false;
    }

    if (name === 'binding' || name === 'reserved' || name === 'platform') {
      const matched = this.findReservedConflict(this.binding);
      if (matched) {
        this.conflictBinding = matched;
        this.conflictMessage = `Conflicts with ${formatMonokShortcutDisplay(this.binding, this.platform)}`;
      } else if (!this.isRecording) {
        this.conflictBinding = null;
        this.conflictMessage = '';
      }
    }

    this.syncState();
  }

  startRecording(): boolean {
    if (this.disabled) return false;
    this.isRecording = true;
    this.conflictBinding = null;
    this.conflictMessage = '';
    this.syncState();
    return true;
  }

  stopRecording(): void {
    if (!this.isRecording && !this.conflictBinding) return;
    this.isRecording = false;
    const matched = this.findReservedConflict(this.binding);
    this.conflictBinding = matched;
    this.conflictMessage = matched
      ? `Conflicts with ${formatMonokShortcutDisplay(this.binding, this.platform)}`
      : '';
    this.syncState();
  }

  clear(): boolean {
    if (this.disabled) return false;
    const hadBinding = Boolean(this.binding);
    this.isRecording = false;
    this.conflictBinding = null;
    this.conflictMessage = '';
    this.reflectAttr('binding', null);
    this.syncState();
    if (hadBinding) {
      this.dispatchEvent(
        new CustomEvent<MonokShortcutChangeDetail>('mk-change', {
          bubbles: true,
          composed: true,
          detail: { binding: '', displayLabel: '' },
        })
      );
    }
    return hadBinding;
  }

  private reflectAttr(name: string, value: string | null): void {
    this.reflecting = true;
    try {
      if (value === null) {
        if (this.hasAttribute(name)) this.removeAttribute(name);
      } else if (this.getAttribute(name) !== value) {
        this.setAttribute(name, value);
      }
    } finally {
      this.reflecting = false;
    }
  }

  private getPart(part: string): HTMLElement | null {
    const el = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return el && el.closest(MONOK_SHORTCUT_RECORDER_TAG) === this ? el : null;
  }

  private findReservedConflict(binding: string): string | null {
    if (!binding) return null;
    const parsed = parseBinding(binding);
    if (!parsed) return null;
    const platform = this.platform;
    const candidateSig = platformKeySignature(parsed, platform);
    const rawReserved = this.getAttribute('reserved') ?? '';
    for (const token of rawReserved.split(',')) {
      const trimmed = token.trim();
      if (!trimmed) continue;
      const reservedParsed = parseBinding(trimmed);
      if (!reservedParsed) continue;
      if (platformKeySignature(reservedParsed, platform) === candidateSig) {
        return canonicalBindingFromChord(reservedParsed);
      }
    }
    return null;
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.disabled) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const trigger = target.closest<HTMLElement>('[data-part="trigger"]');
    if (trigger && trigger.closest(MONOK_SHORTCUT_RECORDER_TAG) === this) {
      this.startRecording();
      if (typeof trigger.focus === 'function') {
        trigger.focus();
      }
    }
  };

  private readonly handleFocusOut = (event: FocusEvent): void => {
    if (!this.isRecording) return;
    const nextTarget = event.relatedTarget;
    if (nextTarget instanceof Node && this.contains(nextTarget)) return;
    this.stopRecording();
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    if (event.isComposing || event.keyCode === 229) return;

    if (!this.isRecording) {
      if (event.key === 'Enter' || event.key === ' ') {
        const target = event.target;
        if (target instanceof Element && target.closest('[data-part="trigger"]')) {
          event.preventDefault();
          this.startRecording();
        }
      }
      return;
    }

    const rawKey = event.key;
    if (!rawKey || BARE_MODIFIER_KEYS.has(rawKey.toLowerCase())) {
      return;
    }

    const hasModifiers = event.ctrlKey || event.metaKey || event.altKey || event.shiftKey;

    if (!hasModifiers && rawKey === 'Escape') {
      event.preventDefault();
      this.stopRecording();
      return;
    }

    if (!hasModifiers && (rawKey === 'Backspace' || rawKey === 'Delete')) {
      event.preventDefault();
      this.clear();
      return;
    }

    event.preventDefault();

    const chord: ParsedChord = {
      mod: false,
      ctrl: event.ctrlKey,
      meta: event.metaKey,
      alt: event.altKey,
      shift: event.shiftKey,
      key: normalizeKeyToken(rawKey),
    };
    const nextBinding = canonicalBindingFromChord(chord);
    const displayLabel = formatMonokShortcutDisplay(nextBinding, this.platform);
    const matchedReserved = this.findReservedConflict(nextBinding);

    if (matchedReserved) {
      this.conflictBinding = matchedReserved;
      this.conflictMessage = `Conflicts with ${displayLabel}`;
      this.syncState();
      this.dispatchEvent(
        new CustomEvent<MonokShortcutConflictDetail>('mk-conflict', {
          bubbles: true,
          composed: true,
          detail: {
            binding: nextBinding,
            displayLabel,
            reserved: matchedReserved,
          },
        })
      );
      return;
    }

    this.conflictBinding = null;
    this.conflictMessage = '';
    this.isRecording = false;
    this.reflectAttr('binding', nextBinding);
    this.syncState();
    this.dispatchEvent(
      new CustomEvent<MonokShortcutChangeDetail>('mk-change', {
        bubbles: true,
        composed: true,
        detail: {
          binding: nextBinding,
          displayLabel,
        },
      })
    );
  };

  private syncState(): void {
    const disabled = this.disabled;
    const platform = this.platform;
    const binding = this.binding;
    const displayLabel = formatMonokShortcutDisplay(binding, platform);
    const placeholder = this.getAttribute('placeholder')?.trim() || 'Press shortcut…';
    const hasConflict = Boolean(this.conflictBinding);

    this.setAttribute('data-scope', 'shortcut-recorder');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-platform', platform);
    this.setAttribute('data-recording', String(this.isRecording));
    this.setAttribute('data-disabled', String(disabled));
    this.setAttribute('data-conflict', String(hasConflict));
    if (binding) {
      this.setAttribute('data-binding', binding);
    } else {
      this.removeAttribute('data-binding');
    }

    const trigger = this.getPart('trigger');
    if (trigger) {
      trigger.setAttribute('data-scope', 'shortcut-recorder');
      trigger.setAttribute('aria-pressed', String(this.isRecording));
      trigger.setAttribute('data-recording', String(this.isRecording));
      const label = this.getAttribute('label')?.trim();
      if (label && !trigger.hasAttribute('aria-label')) {
        trigger.setAttribute('aria-label', label);
      }
      if ('disabled' in trigger) {
        (trigger as HTMLButtonElement).disabled = disabled;
      } else if (disabled) {
        trigger.setAttribute('aria-disabled', 'true');
        trigger.setAttribute('tabindex', '-1');
      } else {
        trigger.removeAttribute('aria-disabled');
        if (!trigger.hasAttribute('tabindex')) {
          trigger.setAttribute('tabindex', '0');
        }
      }
      if (trigger.children.length === 0) {
        const nextText = this.isRecording
          ? 'Press keys…'
          : displayLabel || placeholder;
        if (trigger.textContent !== nextText) {
          trigger.textContent = nextText;
        }
      }
    }

    const conflictEl = this.getPart('conflict');
    if (conflictEl) {
      conflictEl.setAttribute('data-scope', 'shortcut-recorder');
      conflictEl.setAttribute('role', 'alert');
      conflictEl.setAttribute('aria-live', 'polite');
      conflictEl.hidden = !hasConflict;
      const nextMsg = hasConflict ? this.conflictMessage : '';
      if (conflictEl.textContent !== nextMsg) {
        conflictEl.textContent = nextMsg;
      }
    }
  }
}

export function registerMonokShortcutRecorder(): boolean {
  return defineCustomElementOnce(MONOK_SHORTCUT_RECORDER_TAG, MonokShortcutRecorderElement);
}
