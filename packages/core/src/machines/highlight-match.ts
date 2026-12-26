/**
 * Zero-DOM ES2022 text-match highlighter modeled after Ark UI / Mantine `Highlight`.
 * Produces deterministic `{ text, matched }[]` segments without HTML strings or RegExp injection.
 * Preserves exact original UTF-16 offsets even under Unicode case-fold expansion (e.g. U+0130).
 */

export interface HighlightOptions {
  readonly caseSensitive?: boolean;
  readonly wholeWord?: boolean;
}

export interface HighlightSegment {
  readonly text: string;
  readonly matched: boolean;
}

function isWordChar(ch: string): boolean {
  return /[\p{L}\p{N}_]/u.test(ch);
}

function buildFoldedWithMap(text: string): { folded: string; starts: number[]; ends: number[] } {
  let folded = '';
  const starts: number[] = [];
  const ends: number[] = [];
  let i = 0;
  while (i < text.length) {
    const cp = text.codePointAt(i)!;
    const width = cp > 0xffff ? 2 : 1;
    const raw = text.slice(i, i + width);
    const low = raw.toLowerCase();
    for (let j = 0; j < low.length; j += 1) {
      starts.push(i);
      ends.push(i + width);
    }
    folded += low;
    i += width;
  }
  return { folded, starts, ends };
}

function charBefore(text: string, idx: number): string {
  if (idx <= 0) return '';
  const prev = text.charCodeAt(idx - 1);
  if (prev >= 0xdc00 && prev <= 0xdfff && idx >= 2) {
    const hi = text.charCodeAt(idx - 2);
    if (hi >= 0xd800 && hi <= 0xdbff) return text.slice(idx - 2, idx);
  }
  return text.slice(idx - 1, idx);
}

function charAt(text: string, idx: number): string {
  if (idx >= text.length) return '';
  const cp = text.codePointAt(idx)!;
  return text.slice(idx, idx + (cp > 0xffff ? 2 : 1));
}

export function splitHighlightSegments(
  text: string,
  queries: string | readonly string[],
  options: HighlightOptions = {},
): HighlightSegment[] {
  if (!text) return [];
  const rawTerms = Array.isArray(queries) ? queries : [queries];
  const caseSensitive = Boolean(options.caseSensitive);
  const wholeWord = Boolean(options.wholeWord);

  const foldedInfo = caseSensitive ? null : buildFoldedWithMap(text);
  const haystack = foldedInfo ? foldedInfo.folded : text;

  const terms = rawTerms
    .map((term) => (typeof term === 'string' ? term : '').trim())
    .filter((term) => term.length > 0)
    .map((term) => (caseSensitive ? term : term.toLowerCase()));

  if (terms.length === 0) {
    return [{ text, matched: false }];
  }

  const intervals: Array<[number, number]> = [];
  for (const needle of terms) {
    let from = 0;
    while (from <= haystack.length - needle.length) {
      const idx = haystack.indexOf(needle, from);
      if (idx === -1) break;
      const endFold = idx + needle.length;
      const origStart = foldedInfo ? foldedInfo.starts[idx]! : idx;
      const origEnd = foldedInfo ? foldedInfo.ends[endFold - 1]! : endFold;
      if (wholeWord) {
        const before = charBefore(text, origStart);
        const after = charAt(text, origEnd);
        const beforeOk = origStart === 0 || !isWordChar(before);
        const afterOk = origEnd === text.length || !isWordChar(after);
        if (!beforeOk || !afterOk) {
          from = idx + 1;
          continue;
        }
      }
      intervals.push([origStart, origEnd]);
      from = endFold;
    }
  }

  if (intervals.length === 0) {
    return [{ text, matched: false }];
  }

  intervals.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged: Array<[number, number]> = [];
  for (const [start, end] of intervals) {
    const prev = merged[merged.length - 1];
    if (!prev || start > prev[1]) {
      merged.push([start, end]);
    } else if (end > prev[1]) {
      prev[1] = end;
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), matched: false });
    }
    segments.push({ text: text.slice(start, end), matched: true });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), matched: false });
  }
  return segments;
}
