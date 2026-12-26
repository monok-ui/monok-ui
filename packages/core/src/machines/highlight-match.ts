/**
 * Zero-DOM ES2022 text-match highlighter modeled after Ark UI / Mantine `Highlight`.
 * Produces deterministic `{ text, matched }[]` segments without HTML strings or RegExp injection.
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

export function splitHighlightSegments(
  text: string,
  queries: string | readonly string[],
  options: HighlightOptions = {},
): HighlightSegment[] {
  if (!text) return [];
  const rawTerms = Array.isArray(queries) ? queries : [queries];
  const caseSensitive = Boolean(options.caseSensitive);
  const wholeWord = Boolean(options.wholeWord);
  const haystack = caseSensitive ? text : text.toLowerCase();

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
      const end = idx + needle.length;
      if (wholeWord) {
        const beforeOk = idx === 0 || !isWordChar(text[idx - 1] ?? '');
        const afterOk = end === text.length || !isWordChar(text[end] ?? '');
        if (!beforeOk || !afterOk) {
          from = idx + 1;
          continue;
        }
      }
      intervals.push([idx, end]);
      from = end;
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
