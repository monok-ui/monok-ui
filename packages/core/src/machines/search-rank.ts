/**
 * Pure zero-DOM search relevance scorer (exact > prefix > word-boundary > substring > subsequence).
 * Ideal for CommandPalette, Combobox, and registry catalog filtering without heavy fuzzy dependencies.
 */
export function scoreSearchMatch(candidate: string, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const text = candidate.toLowerCase();
  if (!text) return 0;

  if (text === q) return 1000;
  if (text.startsWith(q)) return 800 - Math.min(200, text.length - q.length);

  const exactIdx = text.indexOf(q);
  if (exactIdx !== -1) {
    const prev = text[exactIdx - 1];
    const isBoundary = prev === ' ' || prev === '-' || prev === '_' || prev === '/' || prev === '.';
    return (isBoundary ? 600 : 400) - Math.min(150, exactIdx);
  }

  // Subsequence fallback (e.g. "cb" -> "combobox")
  let qi = 0;
  let gapPenalty = 0;
  let prevMatch = -1;
  for (let ti = 0; ti < text.length && qi < q.length; ti += 1) {
    if (text[ti] === q[qi]) {
      if (prevMatch !== -1 && ti - prevMatch > 1) gapPenalty += ti - prevMatch - 1;
      prevMatch = ti;
      qi += 1;
    }
  }
  if (qi < q.length) return 0;
  return Math.max(10, 200 - gapPenalty * 5);
}

export function rankByQuery<T>(
  items: readonly T[],
  query: string,
  getText: (item: T) => string | readonly string[]
): T[] {
  const q = query.trim();
  if (!q) return [...items];

  const scored: Array<{ item: T; score: number; idx: number }> = [];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i]!;
    const raw = getText(item);
    const fields = Array.isArray(raw) ? raw : [raw];
    let best = 0;
    for (const field of fields) {
      const s = scoreSearchMatch(field, q);
      if (s > best) best = s;
    }
    if (best > 0) scored.push({ item, score: best, idx: i });
  }

  scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
  return scored.map((entry) => entry.item);
}
