/**
 * Zero-DOM ES2022 RFC 9110 Section 8.8.3 / 13.1.2 ETag parser & If-None-Match weak matcher
 * mirroring `MonokETagService` (#40 milestone).
 */

export interface ParsedETag {
  readonly opaqueTag: string;
  readonly isWeak: boolean;
}

export function parseETag(raw: string): ParsedETag | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let isWeak = false;
  let slice = trimmed;
  if (slice.startsWith('W/')) {
    isWeak = true;
    slice = slice.slice(2);
  }
  if (slice.length < 2 || !slice.startsWith('"') || !slice.endsWith('"')) return null;
  const inner = slice.slice(1, -1);
  for (let i = 0; i < inner.length; i += 1) {
    const code = inner.charCodeAt(i);
    if (code === 0x22 || code === 0x5c || code < 0x21 || code === 0x7f) return null;
  }
  return { opaqueTag: inner, isWeak };
}

export function matchesETagWeak(a: string, b: string): boolean {
  const pa = parseETag(a);
  const pb = parseETag(b);
  if (!pa || !pb) return false;
  return pa.opaqueTag === pb.opaqueTag;
}

export function matchesIfNoneMatch(header: string, currentETag: string): boolean {
  const h = header.trim();
  if (h === '*') return true;
  const current = parseETag(currentETag);
  if (!current) return false;
  return h.split(',').some((part) => {
    const candidate = parseETag(part);
    return candidate !== null && candidate.opaqueTag === current.opaqueTag;
  });
}
