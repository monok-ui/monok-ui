const SAFE_SCHEMES = new Set(['http', 'https', 'mailto', 'tel']);

/**
 * The address when a link or picture may use it, otherwise null. Text of a model is not trusted:
 * `javascript:`, `data:` and schemes that open other apps are dropped. Relative addresses stay.
 */
export function safeUrl(url: string): string | null {
  // Browsers skip control characters and spaces in a scheme, so "java\nscript:" would run.
  const clean = url.replace(/[\u0000-\u0020\u007f-\u009f\u200b-\u200f\u2028\u2029\ufeff]/g, '');
  if (!clean) return null;
  const scheme = /^([^/?#:]*):/.exec(clean)?.[1];
  if (scheme !== undefined && !SAFE_SCHEMES.has(scheme.toLowerCase())) return null;
  return url.trim();
}

/** The host of an address without "www.", to show where a link goes. */
export function hostOf(url: string): string {
  const host = /^[a-z][a-z0-9+.-]*:\/\/(?:[^/?#@]*@)?([^/?#:]+)/i.exec(url.trim())?.[1];
  return (host ?? url).replace(/^www\./i, '');
}
