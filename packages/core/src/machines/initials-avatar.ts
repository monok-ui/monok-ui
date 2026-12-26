/**
 * Zero-DOM ES2022 Unicode-safe avatar initials extractor & deterministic SSR-safe tone bucket picker.
 */

export function extractInitials(name: string, maxChars = 2): string {
  const cap = Number.isFinite(maxChars) && maxChars >= 1 ? Math.min(3, Math.floor(maxChars)) : 2;
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return '?';
  if (words.length === 1) {
    return Array.from(words[0]!).slice(0, cap).join('').toUpperCase();
  }
  const first = Array.from(words[0]!)[0] ?? '';
  const last = Array.from(words[words.length - 1]!)[0] ?? '';
  return Array.from(first + last).slice(0, cap).join('').toUpperCase();
}

/** Deterministic FNV-1a hash mapping a key/name to `0 .. buckets - 1` (zero `Math.random()`). */
export function pickAvatarToneIndex(seed: string, buckets = 6): number {
  const safeBuckets = Number.isFinite(buckets) && buckets >= 1 ? Math.floor(buckets) : 6;
  let hash = 0x811c9dc5;
  const normalized = seed.trim().toLowerCase();
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) % safeBuckets;
}
