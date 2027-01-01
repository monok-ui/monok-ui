import { describe, expect, it, vi } from 'vitest';
import {
  createKeyStateTracker,
  formatHotkeyDisplay,
  matchesHotkey,
  parseHotkey,
} from '@monok-ui/core';
import { bindHotkeys } from '@monok-ui/dom';

describe('Wave 17: Cross-platform Hotkeys engine & DOM binder', () => {
  it('normalizes Mod chords canonically and formats Mac vs non-Mac display hints', () => {
    const parsed = parseHotkey('shift+mod+k');
    expect(parsed.canonical).toBe('Mod+Shift+K');
    expect(formatHotkeyDisplay(parsed, 'mac')).toBe('⇧⌘K');
    expect(formatHotkeyDisplay(parsed, 'other')).toBe('Ctrl+Shift+K');
    expect(formatHotkeyDisplay('Mod+Enter', 'mac')).toBe('⌘↵');
  });

  it('strictly matches modifiers per platform and rejects IME composition', () => {
    expect(
      matchesHotkey(
        'Mod+S',
        { key: 's', metaKey: true, ctrlKey: false, altKey: false, shiftKey: false },
        'mac'
      )
    ).toBe(true);
    expect(
      matchesHotkey(
        'Mod+S',
        { key: 's', metaKey: false, ctrlKey: true, altKey: false, shiftKey: false },
        'other'
      )
    ).toBe(true);
    expect(
      matchesHotkey(
        'Mod+Z',
        { key: 'z', metaKey: true, ctrlKey: false, altKey: false, shiftKey: true },
        'mac'
      )
    ).toBe(false);
    expect(
      matchesHotkey(
        'Mod+S',
        { key: 's', metaKey: true, ctrlKey: false, altKey: false, shiftKey: false, isComposing: true },
        'mac'
      )
    ).toBe(false);
  });

  it('clears ghost held keys when Meta is released (macOS keyup drop mitigation)', () => {
    const tracker = createKeyStateTracker();
    tracker.press('Meta');
    tracker.press('k');
    expect(tracker.isPressed('K')).toBe(true);
    tracker.release('Meta');
    expect(tracker.isPressed('Meta')).toBe(false);
    expect(tracker.isPressed('K')).toBe(false);
  });

  it('bindHotkeys guards plain keys inside inputs while allowing Escape and Mod chords', () => {
    const onSlash = vi.fn();
    const onEscape = vi.fn();
    const onModK = vi.fn();
    const unbind = bindHotkeys(
      document,
      [
        { hotkey: '/', handler: onSlash },
        { hotkey: 'Escape', handler: onEscape },
        { hotkey: 'Mod+K', handler: onModK },
      ],
      { platform: 'mac' }
    );

    const input = document.createElement('input');
    document.body.appendChild(input);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }));
    expect(onSlash).not.toHaveBeenCalled();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(onEscape).toHaveBeenCalledTimes(1);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }));
    expect(onModK).toHaveBeenCalledTimes(1);

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }));
    expect(onSlash).toHaveBeenCalledTimes(1);

    unbind();
    input.remove();
  });
});
