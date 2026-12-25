'use client';

import * as React from 'react';
import { copyTextToClipboard, watchMediaQuery } from '@monok-ui/dom';

/**
 * SSR-hydration-safe media query hook: starts from `defaultMatch` on first render
 * and subscribes cleanly inside `useEffect`.
 */
export function useMediaQuery(query: string, defaultMatch = false): boolean {
  const [matches, setMatches] = React.useState(defaultMatch);

  React.useEffect(() => {
    return watchMediaQuery(query, setMatches, defaultMatch);
  }, [query, defaultMatch]);

  return matches;
}

export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)', false);
}

export function useColorScheme(): 'light' | 'dark' {
  return useMediaQuery('(prefers-color-scheme: dark)', false) ? 'dark' : 'light';
}

export function useForcedColors(): boolean {
  return useMediaQuery('(forced-colors: active)', false);
}

export function useClipboard(timeoutMs = 1600): {
  copied: boolean;
  copy: (text: string) => Promise<boolean>;
  reset: () => void;
} {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = React.useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setCopied(false);
  }, []);

  const copy = React.useCallback(
    async (text: string): Promise<boolean> => {
      const ok = await copyTextToClipboard(text);
      if (!ok) return false;
      reset();
      setCopied(true);
      timerRef.current = setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, timeoutMs);
      return true;
    },
    [reset, timeoutMs]
  );

  React.useEffect(() => reset, [reset]);

  return { copied, copy, reset };
}
