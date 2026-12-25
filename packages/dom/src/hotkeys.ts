import {
  createKeyStateTracker,
  matchesHotkey,
  parseHotkey,
  type HotkeyPlatform,
} from '@monok-ui/core';
import { isImeComposing } from './normalize.js';

export interface HotkeyBinding {
  hotkey: string;
  handler: (event: KeyboardEvent) => void;
  preventDefault?: boolean;
  /** Allow firing inside `<input>`, `<textarea>`, `<select>`, and `contenteditable`. */
  enableInInputs?: boolean;
  enabled?: boolean;
}

export interface BindHotkeysOptions {
  platform?: HotkeyPlatform;
}

export function detectHotkeyPlatform(): HotkeyPlatform {
  if (typeof navigator === 'undefined') return 'other';
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const raw = nav.userAgentData?.platform || nav.platform || nav.userAgent || '';
  return /mac|iphone|ipad|ipod/i.test(raw) ? 'mac' : 'other';
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as { tagName?: string; isContentEditable?: boolean };
  const tag = (el.tagName ?? '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(el.isContentEditable);
}

/**
 * Attaches IME-safe, editable-aware, macOS stuck-key-safe keyboard shortcuts
 * to a DOM EventTarget (window, document, or container element).
 */
export function bindHotkeys(
  target: EventTarget | null | undefined,
  bindings: HotkeyBinding[],
  options: BindHotkeysOptions = {}
): () => void {
  if (!target) return () => {};
  const platform = options.platform ?? detectHotkeyPlatform();
  const tracker = createKeyStateTracker();
  const parsed = bindings.map((binding) => ({
    binding,
    chord: parseHotkey(binding.hotkey),
  }));

  const onKeyDown = (raw: Event) => {
    const event = raw as KeyboardEvent;
    if (isImeComposing(event)) return;
    tracker.press(event.key);

    const editable = isEditableTarget(event.target);
    for (const { binding, chord } of parsed) {
      if (binding.enabled === false) continue;
      if (editable && !binding.enableInInputs) {
        const isAllowedInInput = chord.key === 'Escape' || chord.mod || chord.meta || chord.ctrl || chord.alt;
        if (!isAllowedInInput) continue;
      }
      if (matchesHotkey(chord, event, platform)) {
        if (binding.preventDefault !== false) {
          event.preventDefault();
        }
        binding.handler(event);
        return;
      }
    }
  };

  const onKeyUp = (raw: Event) => {
    const event = raw as KeyboardEvent;
    tracker.release(event.key);
  };

  const onReset = () => {
    tracker.reset();
  };

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  if (typeof window !== 'undefined') {
    window.addEventListener('blur', onReset);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onReset);
  }

  return () => {
    target.removeEventListener('keydown', onKeyDown);
    target.removeEventListener('keyup', onKeyUp);
    if (typeof window !== 'undefined') {
      window.removeEventListener('blur', onReset);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onReset);
    }
    tracker.reset();
  };
}
