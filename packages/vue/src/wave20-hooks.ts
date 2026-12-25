import { computed, onMounted, onScopeDispose, ref, type Ref } from 'vue';
import { copyTextToClipboard, watchMediaQuery } from '@monok-ui/dom';

export function useMediaQuery(query: string, defaultMatch = false): Ref<boolean> {
  const matches = ref(defaultMatch);
  let cleanup: (() => void) | null = null;

  onMounted(() => {
    cleanup = watchMediaQuery(query, (next) => {
      matches.value = next;
    }, defaultMatch);
  });

  onScopeDispose(() => {
    cleanup?.();
    cleanup = null;
  });

  return matches;
}

export function useReducedMotion(): Ref<boolean> {
  return useMediaQuery('(prefers-reduced-motion: reduce)', false);
}

export function useColorScheme() {
  const dark = useMediaQuery('(prefers-color-scheme: dark)', false);
  return computed<'light' | 'dark'>(() => (dark.value ? 'dark' : 'light'));
}

export function useForcedColors(): Ref<boolean> {
  return useMediaQuery('(forced-colors: active)', false);
}

export function useClipboard(timeoutMs = 1600): {
  copied: Ref<boolean>;
  copy: (text: string) => Promise<boolean>;
  reset: () => void;
} {
  const copied = ref(false);
  let timer: ReturnType<typeof setTimeout> | null = null;

  const reset = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    copied.value = false;
  };

  const copy = async (text: string): Promise<boolean> => {
    const ok = await copyTextToClipboard(text);
    if (!ok) return false;
    reset();
    copied.value = true;
    timer = setTimeout(() => {
      copied.value = false;
      timer = null;
    }, timeoutMs);
    return true;
  };

  onScopeDispose(reset);

  return { copied, copy, reset };
}
