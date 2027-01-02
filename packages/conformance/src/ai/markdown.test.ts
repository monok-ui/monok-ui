import { describe, expect, it } from 'vitest';
import { createMarkdownStream, parseMarkdown, type MarkdownBlock, type MarkdownInline, type MarkdownNode } from '@monok-ui/ai/markdown';

const ANSWER = `# Plan

Use **bold text**, *soft text*, ~~old~~ and \`inline code\` with [a link](https://example.com/a_(b)) here [1].

1. First **step**
2. Second step
   - nested \`item\`
   - another

- [ ] open task
- [x] done task

> A quote with **weight**
> on two lines

| Name | Value |
| --- | ---: |
| a | **1** |
| b | 2 |

\`\`\`ts
const a = \`x\`;
// **not bold**
\`\`\`

Snake_case and 5*3 stay, and ![a picture](https://example.com/p.png) too.

---

Last line.`;

const nodes = (blocks: readonly MarkdownBlock[]): MarkdownNode[] => blocks.map((block) => block.node);

/** Every piece of text that is shown outside of code. */
function shownText(list: readonly MarkdownNode[]): string[] {
  const inline = (items: readonly MarkdownInline[]): string[] =>
    items.flatMap((item) => (item.type === 'text' ? [item.text] : 'children' in item ? inline(item.children) : []));
  return list.flatMap((node): string[] => {
    switch (node.type) {
      case 'paragraph':
      case 'heading':
        return inline(node.children);
      case 'quote':
        return shownText(node.children);
      case 'list':
        return node.items.flatMap((item) => shownText(item.children));
      case 'table':
        return [...node.header, ...node.rows.flat()].flatMap(inline);
      default:
        return [];
    }
  });
}

describe('streaming Markdown', () => {
  it('ends with the same result as parsing at once, for every size of chunk', () => {
    const whole = nodes(parseMarkdown(ANSWER));
    for (const size of [1, 2, 3, 7, 40]) {
      const stream = createMarkdownStream();
      for (let end = size; end < ANSWER.length; end += size) stream.update(ANSWER.slice(0, end), { streaming: true });
      expect(nodes(stream.update(ANSWER)), `chunks of ${size}`).toEqual(whole);
    }
  });

  it('shows no half-written marks at any point', () => {
    const stream = createMarkdownStream();
    for (let end = 1; end <= ANSWER.length; end += 1) {
      const text = shownText(nodes(stream.update(ANSWER.slice(0, end), { streaming: true }))).join('\n');
      const at = JSON.stringify(ANSWER.slice(Math.max(0, end - 24), end));
      expect(text, at).not.toMatch(/\*\*|~~|`|\]\(|!\[|\| ?-|^\s*\||^#/m);
    }
  });

  it('keeps the objects and keys of blocks that are finished', () => {
    const stream = createMarkdownStream();
    const first = stream.update('One.\n\nTwo.\n\nThree', { streaming: true });
    const second = stream.update('One.\n\nTwo.\n\nThree and more', { streaming: true });
    expect(second[0]).toBe(first[0]);
    expect(second[1]).toBe(first[1]);
    expect(second[2]!.key).toBe(first[2]!.key);
    expect(second[2]).not.toBe(first[2]);
    expect(stream.update('One.\n\nTwo.\n\nThree and more', { streaming: true })).toBe(second);
  });

  it('marks code as complete when its fence has closed', () => {
    const stream = createMarkdownStream();
    const at = (text: string) => stream.update(text, { streaming: true })[0]?.node;
    expect(at('```t')).toMatchObject({ type: 'code', language: '', text: '', complete: false });
    expect(at('```ts\nlet a')).toMatchObject({ language: 'ts', text: 'let a', complete: false });
    expect(at('```ts\nlet a\n``')).toMatchObject({ text: 'let a', complete: false });
    expect(at('```ts\nlet a\n```')).toMatchObject({ text: 'let a', complete: true });
  });

  it('starts over when the text is replaced', () => {
    const stream = createMarkdownStream();
    stream.update('An **old** answer\n\nwith two parts', { streaming: true });
    expect(nodes(stream.update('New'))).toEqual(nodes(parseMarkdown('New')));
  });

  it('uses an address that is given at the end', () => {
    const text = 'See [the docs][d].\n\nMore.\n\nEven more.\n\n[d]: https://example.com';
    const stream = createMarkdownStream();
    for (let end = 1; end < text.length; end += 1) stream.update(text.slice(0, end), { streaming: true });
    expect(nodes(stream.update(text))).toEqual(nodes(parseMarkdown(text)));
    expect(JSON.stringify(stream.update(text))).toContain('"href":"https://example.com"');
  });
});

describe('Markdown of a model is not trusted', () => {
  it.each(['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'java&#10;script:alert(1)', 'data:text/html,x', 'vbscript:x', 'file:///c:/x'])('drops the address %s', (url) => {
    const json = JSON.stringify(parseMarkdown(`[text](${url}) ![alt](${url})`));
    expect(json).not.toContain('"href"');
    expect(json).not.toContain('"src"');
    expect(json).toContain('text');
  });

  it('keeps web, mail and relative addresses', () => {
    const json = JSON.stringify(parseMarkdown('[a](https://x.y) [b](mailto:a@b.c) [c](/path:1) [d](#part)'));
    for (const url of ['https://x.y', 'mailto:a@b.c', '/path:1', '#part']) expect(json).toContain(`"href":"${url}"`);
  });

  it('shows HTML as text', () => {
    expect(shownText(nodes(parseMarkdown('<img src=x onerror=alert(1)> hi <b>x</b>'))).join('')).toBe('<img src=x onerror=alert(1)> hi <b>x</b>');
  });
});

it('reads sources, entities and line breaks', () => {
  expect(parseMarkdown('A &amp; B [2][^3]<br>C')[0]!.node).toEqual({
    type: 'paragraph',
    children: [{ type: 'text', text: 'A & B ' }, { type: 'citation', id: '2' }, { type: 'citation', id: '3' }, { type: 'break' }, { type: 'text', text: 'C' }],
  });
});

it('gives a source the address that the text names for it', () => {
  expect(parseMarkdown('True [1].\n\n[1]: https://example.com/a')[0]!.node).toEqual({
    type: 'paragraph',
    children: [{ type: 'text', text: 'True ' }, { type: 'citation', id: '1', href: 'https://example.com/a' }, { type: 'text', text: '.' }],
  });
});

it('stays fast for a long answer that arrives in small chunks', () => {
  const long = Array.from({ length: 60 }, () => ANSWER).join('\n\n');
  const stream = createMarkdownStream();
  const started = performance.now();
  for (let end = 20; end < long.length; end += 20) stream.update(long.slice(0, end), { streaming: true });
  const perUpdate = (performance.now() - started) / (long.length / 20);
  expect(perUpdate).toBeLessThan(4);
});
