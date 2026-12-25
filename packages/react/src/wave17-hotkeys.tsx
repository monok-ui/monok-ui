'use client';

import * as React from 'react';
import { formatHotkeyDisplay, type HotkeyPlatform } from '@monok-ui/core';
import { bindHotkeys, detectHotkeyPlatform, type HotkeyBinding } from '@monok-ui/dom';

/**
 * React hook subscribing to cross-platform, IME-safe, editable-aware shortcuts.
 * Stores latest bindings in a ref so inline handlers do not thrash listeners.
 */
export function useHotkeys(
  bindings: HotkeyBinding[],
  options: { target?: EventTarget | null; platform?: HotkeyPlatform; enabled?: boolean } = {}
): void {
  const bindingsRef = React.useRef(bindings);
  bindingsRef.current = bindings;
  const enabled = options.enabled ?? true;
  const descriptorKey = bindings.map((b) => `${b.hotkey}:${b.enableInInputs ? 1 : 0}:${b.preventDefault === false ? 0 : 1}:${b.enabled === false ? 0 : 1}`).join('|');

  React.useEffect(() => {
    if (!enabled) return;
    const target = options.target !== undefined ? options.target : typeof window !== 'undefined' ? window : null;
    if (!target) return;

    const wrapped: HotkeyBinding[] = bindingsRef.current.map((binding, idx) => ({
      ...binding,
      handler: (event) => {
        const current = bindingsRef.current[idx];
        current?.handler(event);
      },
    }));

    return bindHotkeys(target, wrapped, { platform: options.platform });
  }, [enabled, options.target, options.platform, descriptorKey]);
}

export interface KbdShortcutProps {
  hotkey: string;
  platform?: HotkeyPlatform;
  className?: string;
}

/**
 * Renders a platform-appropriate `<kbd>` hint (`⌘⇧K` on macOS/iOS, `Ctrl+Shift+K` elsewhere).
 */
export function KbdShortcut({
  hotkey,
  platform,
  className,
}: KbdShortcutProps): React.ReactElement {
  const resolved = platform ?? detectHotkeyPlatform();
  return (
    <kbd data-scope="kbd" data-part="root" className={className} aria-label={formatHotkeyDisplay(hotkey, resolved)}>
      {formatHotkeyDisplay(hotkey, resolved)}
    </kbd>
  );
}
