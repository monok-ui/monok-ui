/**
 * Pure zero-DOM `@`-mention trigger detector & safe replacement helper
 * (AntD Mentions / AI prompt `@file` / `#tag` composer pattern).
 */
export interface MentionMatch {
  trigger: string;
  query: string;
  startIndex: number;
  endIndex: number;
}

export function detectActiveMention(
  text: string,
  cursorIndex: number,
  triggers: string[] = ['@', '#']
): MentionMatch | null {
  const rawCursor = Number.isFinite(cursorIndex) ? cursorIndex : 0;
  const safeCursor = Math.min(text.length, Math.max(0, Math.floor(rawCursor)));
  const before = text.slice(0, safeCursor);

  for (let i = before.length - 1; i >= 0; i--) {
    const ch = before[i]!;
    if (/\s/.test(ch)) return null;
    if (triggers.includes(ch)) {
      const prev = i > 0 ? before[i - 1]! : ' ';
      if (/\s/.test(prev) || i === 0) {
        return {
          trigger: ch,
          query: before.slice(i + 1),
          startIndex: i,
          endIndex: safeCursor,
        };
      }
      return null;
    }
  }
  return null;
}

export function applyMentionReplacement(
  text: string,
  match: MentionMatch,
  replacementValue: string
): { nextText: string; nextCursor: number } {
  const safeStart = Number.isFinite(match.startIndex)
    ? Math.min(text.length, Math.max(0, Math.floor(match.startIndex)))
    : 0;
  const safeEnd = Number.isFinite(match.endIndex)
    ? Math.min(text.length, Math.max(safeStart, Math.floor(match.endIndex)))
    : safeStart;
  const inserted = `${match.trigger}${replacementValue} `;
  const nextText = `${text.slice(0, safeStart)}${inserted}${text.slice(safeEnd)}`;
  return { nextText, nextCursor: safeStart + inserted.length };
}
