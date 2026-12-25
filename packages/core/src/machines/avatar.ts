const CJK_RE = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;

export interface AvatarInitialsOptions {
  maxChars?: number;
  fallback?: string;
}

/**
 * Extracts Unicode-safe Avatar initials across Latin, CJK, and accented scripts.
 * - `"Alice Smith"` -> `"AS"`
 * - `"张伟"` -> `"张"`
 * - `"Monok"` -> `"MO"` (or `"M"` when `maxChars: 1`)
 */
export function getAvatarInitials(name: string, options: AvatarInitialsOptions = {}): string {
  const fallback = options.fallback ?? '?';
  const rawMax = options.maxChars;
  const maxChars =
    rawMax !== undefined && Number.isFinite(rawMax)
      ? Math.max(1, Math.min(2, Math.floor(rawMax)))
      : 2;
  const trimmed = name.trim();
  if (!trimmed) return fallback;

  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;

  if (parts.length === 1) {
    const firstPart = parts[0]!;
    if (CJK_RE.test(firstPart)) {
      return Array.from(firstPart)[0] ?? fallback;
    }
    return Array.from(firstPart).slice(0, maxChars).join('').toUpperCase();
  }

  const first = Array.from(parts[0]!)[0] ?? '';
  const last = Array.from(parts[parts.length - 1]!)[0] ?? '';
  return `${first}${last}`.slice(0, maxChars).toUpperCase() || fallback;
}

const AVATAR_TONES = [
  '#1d4ed8',
  '#0f766e',
  '#7c3aed',
  '#b45309',
  '#be123c',
  '#0369a1',
  '#4338ca',
  '#15803d',
] as const;

/**
 * Deterministic WCAG-AA-friendly dark badge tone for white-text initials fallbacks.
 */
export function getAvatarToneColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length]!;
}
