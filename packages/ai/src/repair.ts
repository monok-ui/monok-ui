/**
 * Completes Markdown that is still being written, so that a half-written mark does not flash up as
 * plain characters and change its look a moment later. Works on the last block only.
 */

const ITEM = /^\s*(?:[-+*]|\d{1,9}[.)])[ \t]+(?:\[[ xX]\][ \t]+)?/;
const PREFIX = /^(?:\s*>[ \t]?)*(?:\s{0,3}#{1,6}[ \t]+|\s*(?:[-+*]|\d{1,9}[.)])[ \t]+(?:\[[ xX]\][ \t]+)?)?/;
/** A last line that is only the start of something: a list, a line, a heading, a fence or emphasis. */
const ONLY_MARK = /^(?:\s*>)*\s*(?:[-+*]|\d{1,9}[.)]|#{1,6}|>|-{2,}|={1,}|[*_]{1,3}|`{1,2}|~{1,2}|(?:[-+*]|\d{1,9}[.)])[ \t]+\[[ xX]?\]?)?\s*$/;
const DELIMITER = /^\s*\|?[\s:|-]*$/;
const WORD = /[\p{L}\p{N}]/u;

interface OpenFence {
  char: string;
  length: number;
}

/** The fence that is still open at the end of `text`, looking into quotes and lists as well. */
export function openFence(text: string): OpenFence | null {
  let open: OpenFence | null = null;
  for (const line of text.split('\n')) {
    const match = /^(?:\s*(?:>|[-+*](?=\s)|\d{1,9}[.)](?=\s)))*\s*(`{3,}|~{3,})(.*)$/.exec(line);
    if (!match) continue;
    const run = match[1]!;
    if (!open) {
      if (run[0] === '`' && match[2]!.includes('`')) continue;
      open = { char: run[0]!, length: run.length };
    } else if (run[0] === open.char && run.length >= open.length && !match[2]!.trim()) {
      open = null;
    }
  }
  return open;
}

/** Where the run of text that is being written starts: after the last empty line, item, quote or heading. */
function leafStart(block: string): number {
  let start = 0;
  let offset = 0;
  for (const line of block.split('\n')) {
    const mark = PREFIX.exec(line)![0];
    if (!line.trim()) start = offset + line.length;
    else if (mark.trim()) start = offset + mark.length;
    offset += line.length + 1;
  }
  return Math.min(start, block.length);
}

function closeInline(text: string): string {
  const open: { char: string; length: number; at: number }[] = [];
  let out = text;
  let i = 0;
  let code = '';

  while (i < out.length) {
    const char = out[i]!;

    if (char === '\\') {
      if (i === out.length - 1) out = out.slice(0, i);
      i += 2;
      continue;
    }

    if (char === '`') {
      const run = /^`+/.exec(out.slice(i))![0];
      const from = i + run.length;
      let close = -1;
      for (const match of out.slice(from).matchAll(/`+/g)) {
        if (match[0].length === run.length) {
          close = from + match.index;
          break;
        }
      }
      if (close >= 0) {
        i = close + run.length;
        continue;
      }
      // Part of the closing run may be there already.
      const rest = out.slice(from).replace(/`+$/, '');
      if (rest.trim()) {
        out = out.slice(0, from) + rest;
        code = run;
      } else {
        out = out.slice(0, i);
      }
      break;
    }

    const image = char === '!' && out[i + 1] === '[';
    if (char === '[' || image) {
      const start = image ? i + 1 : i;
      const end = closingBracket(out, start);
      const label = out.slice(start + 1, end < 0 ? undefined : end);
      if (end < 0) {
        // Nothing to see of a picture or the number of a source until it is complete.
        if (image || /^\^?\d*$/.test(label)) {
          out = out.slice(0, i);
          break;
        }
        out = out.slice(0, i) + label;
        continue;
      }
      const next = out[end + 1];
      if (next === '(' && closingParen(out, end + 1) < 0) {
        out = image ? out.slice(0, i) : out.slice(0, i) + label;
        if (image) break;
        continue;
      }
      if (next === undefined && !/^(?:\^?\d+|[ xX])$/.test(label)) {
        out = image ? out.slice(0, i) : out.slice(0, i) + label;
        if (image) break;
        continue;
      }
      if (next === '(') i = closingParen(out, end + 1) + 1;
      else i = image ? i + 2 : i + 1;
      continue;
    }

    if (char === '<' && /^<\/?(?:b|br\s*\/?)?$/i.test(out.slice(i))) {
      out = out.slice(0, i);
      break;
    }

    if (char === '*' || char === '_' || char === '~') {
      let length = 1;
      while (out[i + length] === char) length += 1;
      const before = out[i - 1] ?? ' ';
      const after = out[i + length];
      const closes = !/\s/.test(before) && (char !== '_' || after === undefined || !WORD.test(after));
      const from = i;
      let left = length;
      while (closes && left > 0 && open.at(-1)?.char === char) {
        const top = open.at(-1)!;
        const used = Math.min(left, top.length);
        top.length -= used;
        left -= used;
        if (top.length === 0) open.pop();
      }
      i += length;
      if (left === 0 || left > 3) continue;
      if (after === undefined) {
        out = out.slice(0, left === length ? from : i - left);
        break;
      }
      // "5*3" and "snake_case" are no emphasis, and a single "~" mostly means "about".
      if (!/\s/.test(after) && !WORD.test(before) && (char !== '~' || left === 2)) {
        open.push({ char, length: left, at: from });
      }
      continue;
    }

    i += 1;
  }

  if (!code && open.length === 0) return out;
  let end = out.trimEnd();
  if (code) end = `${out}${code}`;
  for (const mark of open.reverse()) {
    // Emphasis around nothing would show its marks.
    if (!code && end.length === mark.at + mark.length) end = end.slice(0, mark.at).trimEnd();
    else end += mark.char.repeat(mark.length);
  }
  return end;
}

function closingBracket(text: string, start: number): number {
  let depth = 0;
  for (let i = start; i < text.length; i += 1) {
    if (text[i] === '\\') i += 1;
    else if (text[i] === '[') depth += 1;
    else if (text[i] === ']' && --depth === 0) return i;
  }
  return -1;
}

function closingParen(text: string, start: number): number {
  let depth = 0;
  for (let i = start; i < text.length; i += 1) {
    if (text[i] === '\\') i += 1;
    else if (text[i] === '(') depth += 1;
    else if (text[i] === ')' && --depth === 0) return i;
  }
  return -1;
}

/** How many cells a row of a table has. */
function cells(row: string): number {
  return row.trim().replace(/^\|/, '').replace(/\\\|/g, '').replace(/\|$/, '').split('|').length;
}

/** `block` as it will most likely look once it is finished. */
export function repairBlock(block: string): string {
  const fence = openFence(block);
  const lines = block.split('\n');
  const last = lines.at(-1)!;

  if (fence) {
    // The first characters of the closing fence are not code.
    const mark = last.trim();
    const partial = lines.length > 1 && mark && mark.length < fence.length && [...mark].every((c) => c === fence.char);
    return partial ? lines.slice(0, -1).join('\n') : block;
  }

  const table = lines.length > 1 && lines[0]!.includes('|') && lines[1]!.includes('-') && DELIMITER.test(lines[1]!) && cells(lines[1]!) === cells(lines[0]!);
  if (table) {
    if (lines.length === 2) return block;
    const cell = Math.max(block.lastIndexOf('\n') + 1, block.lastIndexOf('|') + 1);
    return block.slice(0, cell) + closeInline(block.slice(cell));
  }

  // The head of a table is plain text until the line below it is complete.
  if (!last.trim() && lines.length > 1 && /^\s*\|/.test(lines.at(-2)!)) return repairBlock(lines.slice(0, -1).join('\n'));
  if (/^\s*\|/.test(last)) {
    const above = lines.at(-2);
    const from = above !== undefined && /^\s*\|/.test(above) && DELIMITER.test(last) ? -2 : -1;
    if (from === -2 || above === undefined || !/^\s*\|/.test(above)) return lines.slice(0, from).join('\n');
  }

  const onlyNumber = /^\s*\d{1,9}$/.test(last) && lines.length > 1 && ITEM.test(lines[0]!) && /^\s*\d/.test(lines[0]!);
  if (last.trim() && (ONLY_MARK.test(last) || onlyNumber)) {
    return repairBlock(lines.slice(0, -1).join('\n'));
  }

  const start = leafStart(block);
  return block.slice(0, start) + closeInline(block.slice(start));
}
