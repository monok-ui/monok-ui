import '@angular/compiler';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { describe, expect, it, vi } from 'vitest';
import {
  createKeyStateTracker,
  formatHotkeyDisplay,
  matchesHotkey,
  parseHotkey,
} from '@monok-ui/core';
import { bindHotkeys } from '@monok-ui/dom';
import { KbdShortcut, useHotkeys } from '@monok-ui/react';
import { MkKbdShortcut } from '@monok-ui/vue';
import { MkKbdShortcutComponent } from '@monok-ui/angular';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Wave 17: Cross-platform Hotkeys engine, DOM binder & React hook', () => {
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
    // Shift mismatch must NOT match Mod+Z
    expect(
      matchesHotkey(
        'Mod+Z',
        { key: 'z', metaKey: true, ctrlKey: false, altKey: false, shiftKey: true },
        'mac'
      )
    ).toBe(false);
    // IME composition must be blocked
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

    // Outside input, plain key fires cleanly
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }));
    expect(onSlash).toHaveBeenCalledTimes(1);

    unbind();
    input.remove();
  });

  it('React useHotkeys and KbdShortcut wire cleanly and clean up on unmount', () => {
    const onSave = vi.fn();
    function Demo() {
      useHotkeys([{ hotkey: 'Mod+S', handler: onSave }], { platform: 'other' });
      return React.createElement(KbdShortcut, { hotkey: 'Mod+S', platform: 'other' });
    }

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => {
      root.render(React.createElement(Demo));
    });
    expect(container.querySelector('kbd')?.textContent).toBe('Ctrl+S');

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true }));
    });
    expect(onSave).toHaveBeenCalledTimes(1);

    act(() => root.unmount());
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true }));
    expect(onSave).toHaveBeenCalledTimes(1);
    container.remove();
  });

  it('Vue MkKbdShortcut renders SSR-safe Mac and non-Mac shortcut hints', async () => {
    const html = await renderToString(
      createSSRApp({
        render() {
          return h('div', [
            h(MkKbdShortcut, { hotkey: 'Mod+K', platform: 'mac' }),
            h(MkKbdShortcut, { hotkey: 'Mod+K', platform: 'other' }),
          ]);
        },
      })
    );
    expect(html).toContain('⌘K');
    expect(html).toContain('Ctrl+K');

    const ngKbd = new MkKbdShortcutComponent();
    ngKbd.hotkey = 'Mod+Shift+P';
    ngKbd.platform = 'mac';
    expect(ngKbd.display).toBe('⇧⌘P');
  });
});
