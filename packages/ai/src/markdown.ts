import { Lexer, type Token, type Tokens } from 'marked';
import { decodeEntities } from './entities.js';
import { openFence, repairBlock } from './repair.js';
import { safeUrl } from './url.js';

export type MarkdownInline =
  | { type: 'text'; text: string }
  | { type: 'strong' | 'em' | 'del'; children: MarkdownInline[] }
  | { type: 'code'; text: string }
  | { type: 'break' }
  | { type: 'link'; href: string; title?: string; children: MarkdownInline[] }
  | { type: 'image'; src: string; alt: string; title?: string }
  /** `[1]` or `[^1]`: points at a source by its number. `href` is there when the text gives the address, as in `[1]: https://…`. */
  | { type: 'citation'; id: string; href?: string };

export type MarkdownAlign = 'left' | 'center' | 'right' | null;

export interface MarkdownListItem {
  /** Set for an item with a checkbox. */
  checked?: boolean;
  children: MarkdownNode[];
}

export type MarkdownNode =
  /** `tight`: the text of a list item without empty lines around it. */
  | { type: 'paragraph'; children: MarkdownInline[]; tight?: boolean }
  | { type: 'heading'; depth: 1 | 2 | 3 | 4 | 5 | 6; children: MarkdownInline[] }
  /** `complete` is false while the end of the code has not arrived. */
  | { type: 'code'; text: string; language: string; complete: boolean }
  | { type: 'list'; ordered: boolean; start: number; items: MarkdownListItem[] }
  | { type: 'quote'; children: MarkdownNode[] }
  | { type: 'table'; align: MarkdownAlign[]; header: MarkdownInline[][]; rows: MarkdownInline[][][] }
  | { type: 'rule' };

export interface MarkdownBlock {
  /** Stays the same while text is added, so a framework can keep the element. */
  key: string;
  node: MarkdownNode;
}

export interface MarkdownOptions {
  /** Changes or removes (null) an address, after unsafe ones are gone. */
  transformUrl?: (url: string, kind: 'link' | 'image') => string | null;
}

export interface MarkdownUpdateOptions {
  /** More text is coming: half-written marks at the end are completed or held back. */
  streaming?: boolean;
}

export interface MarkdownStream {
  /**
   * Takes the whole text so far. Blocks that did not change are the same objects as before, and only the
   * end of the text is parsed again.
   */
  update(text: string, options?: MarkdownUpdateOptions): readonly MarkdownBlock[];
}

type Links = Record<string, Pick<Tokens.Link | Tokens.Image, 'href' | 'title'>>;

interface Part extends MarkdownBlock {
  raw: string;
}

const CITATION = /\[\^?(\d{1,3})\]/g;

class Converter {
  constructor(private readonly options: MarkdownOptions) {}

  private url(raw: string, kind: 'link' | 'image'): string | null {
    const url = safeUrl(decodeEntities(raw));
    return url !== null && this.options.transformUrl ? this.options.transformUrl(url, kind) : url;
  }

  private text(text: string, into: MarkdownInline[]): void {
    let from = 0;
    for (const match of text.matchAll(CITATION)) {
      if (match.index > from) this.push(text.slice(from, match.index), into);
      into.push({ type: 'citation', id: match[1]! });
      from = match.index + match[0].length;
    }
    if (from < text.length) this.push(text.slice(from), into);
  }

  private push(text: string, into: MarkdownInline[]): void {
    const last = into.at(-1);
    if (last?.type === 'text') last.text += text;
    else into.push({ type: 'text', text });
  }

  inline(tokens: readonly Token[] | undefined): MarkdownInline[] {
    const out: MarkdownInline[] = [];
    for (const token of tokens ?? []) {
      switch (token.type) {
        case 'strong':
        case 'em':
        case 'del':
          out.push({ type: token.type, children: this.inline(token.tokens) });
          break;
        case 'codespan':
          out.push({ type: 'code', text: (token as Tokens.Codespan).text });
          break;
        case 'br':
          out.push({ type: 'break' });
          break;
        case 'link': {
          const link = token as Tokens.Link;
          const number = /^\[\^?(\d{1,3})\]$/.exec(link.raw)?.[1];
          const href = this.url(link.href, 'link');
          if (number) {
            out.push({ type: 'citation', id: number, ...(href === null ? null : { href }) });
            break;
          }
          const children = this.inline(link.tokens);
          if (href === null) out.push(...children);
          else out.push({ type: 'link', href, children, ...(link.title ? { title: decodeEntities(link.title) } : null) });
          break;
        }
        case 'image': {
          const image = token as Tokens.Image;
          const src = this.url(image.href, 'image');
          const alt = decodeEntities(image.text);
          if (src === null) this.push(alt, out);
          else out.push({ type: 'image', src, alt, ...(image.title ? { title: decodeEntities(image.title) } : null) });
          break;
        }
        case 'html':
          // Tags are shown as they were written. Only the line break, common in tables, does something.
          if (/^<br\s*\/?>$/i.test(token.raw.trim())) out.push({ type: 'break' });
          else this.push(token.raw, out);
          break;
        case 'escape':
          this.push((token as Tokens.Escape).text, out);
          break;
        case 'checkbox':
          break;
        default: {
          const nested = (token as Tokens.Text).tokens;
          if (nested) out.push(...this.inline(nested));
          else this.text(decodeEntities((token as Tokens.Text).text ?? token.raw), out);
        }
      }
    }
    return out;
  }

  blocks(tokens: readonly Token[], streaming: boolean): MarkdownNode[] {
    const nodes: MarkdownNode[] = [];
    for (const token of tokens) {
      const node = this.block(token, streaming);
      if (node) nodes.push(node);
    }
    return nodes;
  }

  block(token: Token, streaming: boolean): MarkdownNode | null {
    switch (token.type) {
      case 'space':
      case 'def':
      case 'checkbox':
        return null;
      case 'heading':
        return {
          type: 'heading',
          depth: Math.min(6, Math.max(1, (token as Tokens.Heading).depth)) as 1,
          children: this.inline(token.tokens),
        };
      case 'code': {
        const code = token as Tokens.Code;
        const open = code.codeBlockStyle !== 'indented' && openFence(code.raw) !== null;
        // The name of the language is not complete before the line ends.
        const named = !streaming || !open || code.raw.includes('\n');
        return {
          type: 'code',
          text: named ? code.text : '',
          language: named ? (/^[^\s{,:]+/.exec(decodeEntities(code.lang ?? ''))?.[0] ?? '').toLowerCase() : '',
          complete: !(streaming && open),
        };
      }
      case 'list': {
        const list = token as Tokens.List;
        return {
          type: 'list',
          ordered: list.ordered,
          start: typeof list.start === 'number' ? list.start : 1,
          items: list.items.map((item) => ({
            ...(item.task ? { checked: Boolean(item.checked) } : null),
            children: this.blocks(item.tokens, streaming),
          })),
        };
      }
      case 'blockquote':
        return { type: 'quote', children: this.blocks(token.tokens ?? [], streaming) };
      case 'table': {
        const table = token as Tokens.Table;
        return {
          type: 'table',
          align: table.align,
          header: table.header.map((cell) => this.inline(cell.tokens)),
          rows: table.rows.map((row) => row.map((cell) => this.inline(cell.tokens))),
        };
      }
      case 'hr':
        return { type: 'rule' };
      case 'html': {
        const text = token.raw.trim();
        return text ? { type: 'paragraph', children: this.inline([{ ...token, type: 'html', raw: text }]) } : null;
      }
      case 'text': {
        const text = token as Tokens.Text;
        const children = this.inline(text.tokens ?? [text]);
        return children.length ? { type: 'paragraph', children, tight: true } : null;
      }
      default: {
        const children = this.inline((token as Tokens.Generic).tokens ?? [token]);
        return children.length ? { type: 'paragraph', children } : null;
      }
    }
  }
}

/** Parses Markdown that grows, such as the answer of a model. Use one stream for one text. */
export function createMarkdownStream(options: MarkdownOptions = {}): MarkdownStream {
  const converter = new Converter(options);
  let source = '';
  let wasStreaming = false;
  /** Blocks that later text cannot change any more, and where the rest starts. */
  let settled: Part[] = [];
  let settledEnd = 0;
  let links: Links = {};
  let linkCount = 0;
  let tail: Part[] = [];
  let result: readonly MarkdownBlock[] = [];

  const lex = (text: string): { tokens: Token[]; links: Links } => {
    const lexer = new Lexer({ gfm: true, breaks: true });
    Object.assign(lexer.tokens.links, links);
    const tokens = lexer.lex(text);
    return { tokens, links: { ...lexer.tokens.links } };
  };

  const reset = () => {
    settled = [];
    settledEnd = 0;
    tail = [];
    links = {};
  };

  const parse = (text: string, streaming: boolean): void => {
    let { tokens, links: found } = lex(text.slice(settledEnd));
    let solid = tokens.filter((token) => token.type !== 'space');
    const growing = solid.at(-1);
    if (streaming && growing?.type === 'def') {
      // Its address may still be half of one.
      const end = tokens.slice(0, tokens.indexOf(growing)).reduce((sum, token) => sum + token.raw.length, settledEnd);
      ({ tokens, links: found } = lex(text.slice(settledEnd, end)));
      solid = tokens.filter((token) => token.type !== 'space');
    }
    const count = Object.keys(found).length;
    if (count !== linkCount) {
      // An address given at the end of the text also counts for the links above it.
      linkCount = count;
      tail = [];
      if (settledEnd > 0) {
        reset();
        parse(text, streaming);
        return;
      }
    }
    links = found;
    // The last block can still grow, and "2" below a list can become its next item. So two stay open.
    const firstOpen = streaming ? solid.at(-2) ?? solid[0] : undefined;
    const last = streaming ? solid.at(-1) : undefined;
    const before = new Map(tail.map((part) => [part.key, part]));
    const open: Part[] = [];
    let offset = settledEnd;
    let settling = true;

    for (const token of tokens) {
      if (token === firstOpen) settling = false;
      const start = offset;
      offset += token.raw.length;
      let raw = token.raw;
      let shown: Token[] = [token];
      if (token === last) {
        raw = repairBlock(token.raw);
        if (raw !== token.raw) shown = raw.trim() ? lex(raw).tokens : [];
      }
      const nodes = converter.blocks(shown, token === last);
      const parts = nodes.map((node, index): Part => {
        const key = index === 0 ? String(start) : `${start}.${index}`;
        const known = before.get(key);
        // An open code block has the same text as a closed one, so compare that too.
        const same = known && known.raw === raw && (known.node.type !== 'code' || (node.type === 'code' && known.node.complete === node.complete));
        return same ? known : { key, node, raw };
      });
      if (settling && streaming) {
        settled.push(...parts);
        settledEnd = offset;
      } else {
        open.push(...parts);
      }
    }
    tail = open;
  };

  return {
    update(text, { streaming = false } = {}) {
      const next = text.replace(/\r\n?/g, '\n');
      if (next === source && streaming === wasStreaming) return result;
      if (!next.startsWith(source)) {
        reset();
        linkCount = 0;
      }
      source = next;
      wasStreaming = streaming;
      parse(next, streaming);
      const parts = [...settled, ...tail];
      const unchanged = parts.length === result.length && parts.every((part, index) => part === result[index]);
      if (!unchanged) result = parts;
      return result;
    },
  };
}

/** Parses a finished text. */
export function parseMarkdown(text: string, options?: MarkdownOptions): readonly MarkdownBlock[] {
  return createMarkdownStream(options).update(text);
}

/** The text without marks, for a label or a preview. */
export function inlineText(nodes: readonly MarkdownInline[]): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'text':
        case 'code':
          return node.text;
        case 'break':
          return ' ';
        case 'image':
          return node.alt;
        case 'citation':
          return '';
        default:
          return inlineText(node.children);
      }
    })
    .join('');
}
