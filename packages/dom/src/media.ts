/**
 * SSR-safe DOM media query & clipboard helpers.
 * Always fall back deterministically when `window.matchMedia` or `navigator.clipboard` is absent.
 */
export function matchesMediaQuery(query: string, defaultMatch = false): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return defaultMatch;
  }
  return Boolean(window.matchMedia(query).matches);
}

export function watchMediaQuery(
  query: string,
  onChange: (matches: boolean) => void,
  defaultMatch = false
): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    onChange(defaultMatch);
    return () => {};
  }
  const mql = window.matchMedia(query);
  onChange(Boolean(mql.matches));
  const handler = (event: MediaQueryListEvent) => onChange(Boolean(event.matches));
  if (typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }
  return () => {};
}

export function watchReducedMotion(onChange: (reduced: boolean) => void): () => void {
  return watchMediaQuery('(prefers-reduced-motion: reduce)', onChange, false);
}

export function watchColorScheme(onChange: (scheme: 'light' | 'dark') => void): () => void {
  return watchMediaQuery(
    '(prefers-color-scheme: dark)',
    (isDark) => onChange(isDark ? 'dark' : 'light'),
    false
  );
}

export function watchForcedColors(onChange: (active: boolean) => void): () => void {
  return watchMediaQuery('(forced-colors: active)', onChange, false);
}

/**
 * Writes text to the clipboard safely using async Clipboard API with a non-throwing
 * hidden-textarea `execCommand('copy')` fallback for restricted WebViews / HTTP previews.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to textarea fallback
    }
  }
  if (typeof document === 'undefined' || !document.body) return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', 'true');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}
