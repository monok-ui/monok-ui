/**
 * Zero-DOM ES2022 advisory client-side file extension & MIME pattern matcher.
 * IMPORTANT: UX affordance only (NOT a security control). Server-side magic-byte inspection
 * and randomized storage filenames remain mandatory against MIME/extension spoofing.
 */

export interface AcceptCandidate {
  readonly name: string;
  readonly mimeType?: string;
}

export function matchesAcceptPattern(
  candidate: AcceptCandidate,
  accept: ReadonlyArray<string>
): boolean {
  if (accept.length === 0) return true;
  const lowerName = candidate.name.trim().toLowerCase();
  const lowerMime = (candidate.mimeType ?? '').trim().toLowerCase();

  for (const rawPattern of accept) {
    const pattern = rawPattern.trim().toLowerCase();
    if (!pattern) continue;
    if (pattern === '*/*') return true;
    if (pattern.startsWith('.')) {
      if (lowerName.endsWith(pattern)) return true;
      continue;
    }
    if (pattern.endsWith('/*')) {
      const prefix = pattern.slice(0, -1);
      if (lowerMime.startsWith(prefix)) return true;
      continue;
    }
    if (lowerMime && lowerMime === pattern) return true;
  }
  return false;
}
