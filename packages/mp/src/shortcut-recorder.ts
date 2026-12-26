export type MpShortcutPlatform = 'mac' | 'other';

export interface MpShortcutKeyEvent {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  isComposing?: boolean;
  keyCode?: number;
}

export interface MpShortcutRecorderOptions {
  defaultBinding?: string;
  reserved?: string[];
  platform?: MpShortcutPlatform;
  disabled?: boolean;
  onChange?: (binding: string, displayLabel: string) => void;
  onConflict?: (binding: string, reserved: string, displayLabel: string) => void;
}

export interface MpShortcutRecorderSnapshot {
  binding: string;
  displayLabel: string;
  platform: MpShortcutPlatform;
  recording: boolean;
  conflict: string | null;
  conflictLabel: string;
  disabled: boolean;
}

export interface MpShortcutRecorderModel {
  getSnapshot(): MpShortcutRecorderSnapshot;
  subscribe(listener: (snapshot: MpShortcutRecorderSnapshot) => void): () => void;
  startRecording(): boolean;
  stopRecording(): boolean;
  recordKey(event: MpShortcutKeyEvent): 'ignored' | 'canceled' | 'cleared' | 'conflict' | 'recorded';
  setBinding(raw: string): boolean;
  clear(): boolean;
  setPlatform(platform: MpShortcutPlatform): boolean;
  setReserved(reserved: string[]): void;
  setDisabled(disabled: boolean): boolean;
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

function normalizeKeyToken(raw: string): string {
  const lower = raw.toLowerCase();
  if (KEY_ALIASES[lower]) return KEY_ALIASES[lower]!;
  if (raw.length === 1) return raw.toUpperCase();
  return raw;
}

function parseChord(raw: string): ParsedChord | null {
  const tokens = raw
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

function canonicalFromChord(chord: ParsedChord): string {
  const parts: string[] = [];
  if (chord.mod) parts.push('Mod');
  if (chord.ctrl) parts.push('Ctrl');
  if (chord.meta) parts.push('Meta');
  if (chord.alt) parts.push('Alt');
  if (chord.shift) parts.push('Shift');
  parts.push(chord.key);
  return parts.join('+');
}

function platformSignature(chord: ParsedChord, platform: MpShortcutPlatform): string {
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

/**
 * Normalizes a `+`-delimited shortcut chord into canonical token order
 * (`Mod+Ctrl+Meta+Alt+Shift+Key`). Returns `''` for bare modifiers or empty input.
 */
export function normalizeMpShortcutBinding(raw: string): string {
  const chord = parseChord(raw);
  return chord ? canonicalFromChord(chord) : '';
}

/**
 * Formats a shortcut binding for display on `'mac'` (`⇧⌘K`) or `'other'` (`Ctrl+Shift+K`).
 */
export function formatMpShortcutBinding(
  binding: string,
  platform: MpShortcutPlatform = 'other'
): string {
  const chord = parseChord(binding);
  if (!chord) return '';

  if (platform === 'mac') {
    const parts: string[] = [];
    if (chord.ctrl) parts.push('⌃');
    if (chord.alt) parts.push('⌥');
    if (chord.shift) parts.push('⇧');
    if (chord.mod || chord.meta) parts.push('⌘');
    parts.push(DISPLAY_SYMBOLS_MAC[chord.key] ?? chord.key);
    return parts.join('');
  }

  const parts: string[] = [];
  if (chord.mod || chord.ctrl) parts.push('Ctrl');
  if (chord.meta) parts.push('Meta');
  if (chord.alt) parts.push('Alt');
  if (chord.shift) parts.push('Shift');
  parts.push(DISPLAY_SYMBOLS_MAC[chord.key] ?? chord.key);
  return parts.join('+');
}

/**
 * Pure zero-DOM ES2022 shortcut recorder controller safe for uni-app and WeChat
 * Mini-Program runtimes. Supports IME guards (`isComposing || keyCode === 229`),
 * bare-modifier ignoring, bare `Escape` cancel, bare `Backspace`/`Delete` clear,
 * and platform-aware reserved conflict detection (expanding `Mod`).
 */
export function createMpShortcutRecorderModel(
  options: MpShortcutRecorderOptions = {}
): MpShortcutRecorderModel {
  let platform: MpShortcutPlatform = options.platform === 'mac' ? 'mac' : 'other';
  let disabled = Boolean(options.disabled);
  let recording = false;
  let binding = normalizeMpShortcutBinding(options.defaultBinding ?? '');
  let reservedList = (options.reserved ?? [])
    .map((entry) => normalizeMpShortcutBinding(entry))
    .filter(Boolean);

  const findConflict = (candidate: string): string | null => {
    if (!candidate) return null;
    const parsedCandidate = parseChord(candidate);
    if (!parsedCandidate) return null;
    const sig = platformSignature(parsedCandidate, platform);
    for (const entry of reservedList) {
      const parsedReserved = parseChord(entry);
      if (parsedReserved && platformSignature(parsedReserved, platform) === sig) {
        return canonicalFromChord(parsedReserved);
      }
    }
    return null;
  };

  let conflict: string | null = findConflict(binding);
  let conflictLabel = conflict ? formatMpShortcutBinding(binding, platform) : '';

  const listeners = new Set<(snapshot: MpShortcutRecorderSnapshot) => void>();

  const getSnapshot = (): MpShortcutRecorderSnapshot => ({
    binding,
    displayLabel: formatMpShortcutBinding(binding, platform),
    platform,
    recording,
    conflict,
    conflictLabel,
    disabled,
  });

  const emit = (): void => {
    const snap = getSnapshot();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  };

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    startRecording() {
      if (disabled) return false;
      recording = true;
      conflict = null;
      conflictLabel = '';
      emit();
      return true;
    },
    stopRecording() {
      if (!recording && !conflict) return false;
      recording = false;
      conflict = findConflict(binding);
      conflictLabel = conflict ? formatMpShortcutBinding(binding, platform) : '';
      emit();
      return true;
    },
    recordKey(event) {
      if (disabled || !recording) return 'ignored';
      if (event.isComposing || event.keyCode === 229) return 'ignored';

      const rawKey = event.key;
      if (!rawKey || BARE_MODIFIER_KEYS.has(rawKey.toLowerCase())) {
        return 'ignored';
      }

      const hasModifiers = Boolean(event.ctrlKey || event.metaKey || event.altKey || event.shiftKey);
      if (!hasModifiers && rawKey === 'Escape') {
        recording = false;
        conflict = findConflict(binding);
        conflictLabel = conflict ? formatMpShortcutBinding(binding, platform) : '';
        emit();
        return 'canceled';
      }

      if (!hasModifiers && (rawKey === 'Backspace' || rawKey === 'Delete')) {
        const hadBinding = Boolean(binding);
        binding = '';
        recording = false;
        conflict = null;
        conflictLabel = '';
        emit();
        if (hadBinding) {
          options.onChange?.('', '');
        }
        return 'cleared';
      }

      const nextBinding = canonicalFromChord({
        mod: false,
        ctrl: Boolean(event.ctrlKey),
        meta: Boolean(event.metaKey),
        alt: Boolean(event.altKey),
        shift: Boolean(event.shiftKey),
        key: normalizeKeyToken(rawKey),
      });
      const label = formatMpShortcutBinding(nextBinding, platform);
      const matched = findConflict(nextBinding);

      if (matched) {
        conflict = matched;
        conflictLabel = label;
        emit();
        options.onConflict?.(nextBinding, matched, label);
        return 'conflict';
      }

      binding = nextBinding;
      recording = false;
      conflict = null;
      conflictLabel = '';
      emit();
      options.onChange?.(binding, label);
      return 'recorded';
    },
    setBinding(raw) {
      const normalized = normalizeMpShortcutBinding(raw);
      if (normalized === binding && !conflict) return false;
      binding = normalized;
      conflict = findConflict(binding);
      conflictLabel = conflict ? formatMpShortcutBinding(binding, platform) : '';
      emit();
      return true;
    },
    clear() {
      const hadBinding = Boolean(binding);
      binding = '';
      recording = false;
      conflict = null;
      conflictLabel = '';
      emit();
      if (hadBinding) {
        options.onChange?.('', '');
      }
      return hadBinding;
    },
    setPlatform(nextPlatform) {
      const normalized: MpShortcutPlatform = nextPlatform === 'mac' ? 'mac' : 'other';
      if (normalized === platform) return false;
      platform = normalized;
      conflict = findConflict(binding);
      conflictLabel = conflict ? formatMpShortcutBinding(binding, platform) : '';
      emit();
      return true;
    },
    setReserved(reserved) {
      reservedList = reserved.map((entry) => normalizeMpShortcutBinding(entry)).filter(Boolean);
      conflict = findConflict(binding);
      conflictLabel = conflict ? formatMpShortcutBinding(binding, platform) : '';
      emit();
    },
    setDisabled(nextDisabled) {
      const coerced = Boolean(nextDisabled);
      if (coerced === disabled) return false;
      disabled = coerced;
      if (disabled) {
        recording = false;
      }
      emit();
      return true;
    },
  };
}
