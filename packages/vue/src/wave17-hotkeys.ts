import { defineComponent, h, onMounted, onScopeDispose, type PropType } from 'vue';
import { formatHotkeyDisplay, type HotkeyPlatform } from '@monok-ui/core';
import { bindHotkeys, detectHotkeyPlatform, type HotkeyBinding } from '@monok-ui/dom';

/**
 * Vue 3 composable attaching IME-safe, editable-aware shortcuts with automatic disposal.
 */
export function useHotkeys(
  bindings: HotkeyBinding[],
  options: { target?: EventTarget | null; platform?: HotkeyPlatform } = {}
): void {
  let cleanup: (() => void) | null = null;

  onMounted(() => {
    const target = options.target !== undefined ? options.target : typeof window !== 'undefined' ? window : null;
    if (!target) return;
    cleanup = bindHotkeys(target, bindings, { platform: options.platform });
  });

  onScopeDispose(() => {
    cleanup?.();
    cleanup = null;
  });
}

export const MkKbdShortcut = defineComponent({
  name: 'MkKbdShortcut',
  props: {
    hotkey: { type: String, required: true },
    platform: { type: String as PropType<HotkeyPlatform>, default: undefined },
  },
  setup(props) {
    return () => {
      const resolved = props.platform ?? detectHotkeyPlatform();
      const label = formatHotkeyDisplay(props.hotkey, resolved);
      return h('kbd', { 'data-scope': 'kbd', 'data-part': 'root', 'aria-label': label }, label);
    };
  },
});
