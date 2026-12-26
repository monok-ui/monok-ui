/**
 * Pure zero-DOM ES2022 XSS-safe text-match highlighter for uni-app & WeChat Mini-Programs.
 * Produces deterministic `{ text, matched }[]` segments via interval merging with zero RegExp
 * injection and code-point-accurate case-folding and whole-word boundary detection.
 */

export interface MpHighlightOptions {
  readonly caseSensitive?: boolean;
  readonly wholeWord?: boolean;
}

export interface MpHighlightSegment {
  readonly text: string;
  readonly matched: boolean;
}

const WORD_CHAR_RE = /[\p{L}\p{N}_]/u;

function isWordCodePoint(cp: number | undefined): boolean {
  if (cp === undefined) return false;
  return WORD_CHAR_RE.test(String.fromCodePoint(cp));
}

function prevCodePoint(text: string, utf16Index: number): number | undefined {
  if (utf16Index <= 0) return undefined;
  const lo = text.charCodeAt(utf16Index - 1);
  if (lo >= 0xdc00 && lo <= 0xdfff && utf16Index >= 2) {
    const hi = text.charCodeAt(utf16Index - 2);
    if (hi >= 0xd800 && hi <= 0xdbff) {
      return ((hi - 0xd800) << 10) + (lo - 0xdc00) + 0x10000;
    }
  }
  return lo;
}

interface FoldedText {
  readonly folded: string;
  /** Original UTF-16 start offset for each UTF-16 index in `folded`. */
  readonly starts: number[];
  /** Original UTF-16 end offset (exclusive) for each UTF-16 index in `folded`. */
  readonly ends: number[];
}

function buildFoldedText(text: string, caseSensitive: boolean): FoldedText {
  if (caseSensitive) {
    const starts: number[] = [];
    const ends: number[] = [];
    for (let i = 0; i < text.length; i += 1) {
      starts.push(i);
      ends.push(i + 1);
    }
    return { folded: text, starts, ends };
  }

  let folded = '';
  const starts: number[] = [];
  const ends: number[] = [];
  let offset = 0;
  while (offset < text.length) {
    const cp = text.codePointAt(offset)!;
    const ch = String.fromCodePoint(cp);
    const nextOffset = offset + ch.length;
    const low = ch.toLowerCase();
    folded += low;
    for (let k = 0; k < low.length; k += 1) {
      starts.push(offset);
      ends.push(nextOffset);
    }
    offset = nextOffset;
  }
  return { folded, starts, ends };
}

/**
 * Splits `text` into plain `{ text, matched }` segments without HTML strings or RegExp syntax.
 * - Handles expanding Unicode lowercase characters (e.g. `'İ'` -> `'i\u0307'`) without drifting offsets.
 * - Uses full Unicode code points for `wholeWord` boundaries.
 * - Sorts and merges overlapping or adjacent match intervals deterministically.
 */
export function splitMpHighlightSegments(
  text: string,
  queries: string | readonly string[],
  options: MpHighlightOptions = {}
): MpHighlightSegment[] {
  if (!text) return [];
  const rawTerms = Array.isArray(queries) ? queries : [queries];
  const caseSensitive = Boolean(options.caseSensitive);
  const wholeWord = Boolean(options.wholeWord);

  const terms = rawTerms
    .map((term) => (typeof term === 'string' ? term : '').trim())
    .filter((term) => term.length > 0)
    .map((term) => (caseSensitive ? term : term.toLowerCase()));

  if (terms.length === 0) {
    return [{ text, matched: false }];
  }

  const { folded: haystack, starts, ends } = buildFoldedText(text, caseSensitive);
  const intervals: Array<[number, number]> = [];

  for (const needle of terms) {
    let from = 0;
    while (from <= haystack.length - needle.length) {
      const idx = haystack.indexOf(needle, from);
      if (idx === -1) break;
      const matchEnd = idx + needle.length;
      const origStart = starts[idx]!;
      const origEnd = ends[matchEnd - 1]!;
      if (wholeWord) {
        const beforeOk = !isWordCodePoint(prevCodePoint(text, origStart));
        const afterOk = origEnd >= text.length || !isWordCodePoint(text.codePointAt(origEnd));
        if (!beforeOk || !afterOk) {
          from = idx + 1;
          continue;
        }
      }
      intervals.push([origStart, origEnd]);
      from = matchEnd;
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

  const segments: MpHighlightSegment[] = [];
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
