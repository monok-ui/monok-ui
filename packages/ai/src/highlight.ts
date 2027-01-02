import type { GrammarState, HighlighterCore, LanguageInput } from '@shikijs/core';

/** What a piece of code is. A style gives each kind a color. */
export type CodeTokenKind = 'plain' | 'keyword' | 'string' | 'string-expression' | 'constant' | 'comment' | 'function' | 'parameter' | 'punctuation' | 'link';

export interface CodeToken {
  text: string;
  kind: CodeTokenKind;
}

export type CodeLine = readonly CodeToken[];

export interface CodeHighlighter {
  /** Takes the whole code so far. Lines that did not change are the same objects as before. */
  update(code: string): readonly CodeLine[];
}

const LANGUAGES = {
  bash: () => import('@shikijs/langs/bash'),
  c: () => import('@shikijs/langs/c'),
  cpp: () => import('@shikijs/langs/cpp'),
  csharp: () => import('@shikijs/langs/csharp'),
  css: () => import('@shikijs/langs/css'),
  diff: () => import('@shikijs/langs/diff'),
  docker: () => import('@shikijs/langs/docker'),
  go: () => import('@shikijs/langs/go'),
  html: () => import('@shikijs/langs/html'),
  java: () => import('@shikijs/langs/java'),
  javascript: () => import('@shikijs/langs/javascript'),
  json: () => import('@shikijs/langs/json'),
  jsx: () => import('@shikijs/langs/jsx'),
  kotlin: () => import('@shikijs/langs/kotlin'),
  markdown: () => import('@shikijs/langs/markdown'),
  php: () => import('@shikijs/langs/php'),
  python: () => import('@shikijs/langs/python'),
  ruby: () => import('@shikijs/langs/ruby'),
  rust: () => import('@shikijs/langs/rust'),
  sql: () => import('@shikijs/langs/sql'),
  swift: () => import('@shikijs/langs/swift'),
  toml: () => import('@shikijs/langs/toml'),
  tsx: () => import('@shikijs/langs/tsx'),
  typescript: () => import('@shikijs/langs/typescript'),
  vue: () => import('@shikijs/langs/vue'),
  xml: () => import('@shikijs/langs/xml'),
  yaml: () => import('@shikijs/langs/yaml'),
} satisfies Record<string, () => LanguageInput>;

type LanguageName = keyof typeof LANGUAGES;

const ALIASES: Record<string, LanguageName> = {
  'c++': 'cpp', 'c#': 'csharp', cs: 'csharp', console: 'bash', dockerfile: 'docker', golang: 'go', htm: 'html', js: 'javascript', jsonc: 'json',
  kt: 'kotlin', md: 'markdown', mjs: 'javascript', patch: 'diff', py: 'python', rb: 'ruby', rs: 'rust', sh: 'bash', shell: 'bash', svg: 'xml',
  ts: 'typescript', yml: 'yaml', zsh: 'bash',
};

const KINDS = new Set<string>(['keyword', 'string', 'string-expression', 'constant', 'comment', 'function', 'parameter', 'punctuation', 'link']);
const THEME = 'monok';
/** Longer lines are data, not code, and would hold up the page. */
const LONGEST_LINE = 2000;

const languageOf = (name: string): LanguageName | null => {
  const lower = name.trim().toLowerCase();
  if (Object.hasOwn(LANGUAGES, lower)) return lower as LanguageName;
  return Object.hasOwn(ALIASES, lower) ? ALIASES[lower]! : null;
};

const plain = (line: string): CodeLine => (line ? [{ text: line, kind: 'plain' }] : []);

/** A browser also breaks a line at the `\r` of a file from Windows, so a blank line would be drawn three times. */
const linesOf = (code: string): string[] => code.split(/\r\n?|\n/);

/** The lines of a code without colors, for the time before its language is loaded. */
export const plainLines = (code: string): readonly CodeLine[] => linesOf(code).map(plain);

let shared: Promise<HighlighterCore> | undefined;
const loaded = new Map<LanguageName, Promise<HighlighterCore | null>>();

/** A page without code does not load any of this. */
async function start(): Promise<HighlighterCore> {
  try {
    const [core, engine] = await Promise.all([import('@shikijs/core'), import('@shikijs/engine-javascript')]);
    return await core.createHighlighterCore({
      themes: [core.createCssVariablesTheme({ name: THEME, variablePrefix: '--', fontStyle: false })],
      langs: [],
      engine: engine.createJavaScriptRegexEngine({ forgiving: true }),
    });
  } catch (error) {
    shared = undefined;
    throw error;
  }
}

function load(language: LanguageName): Promise<HighlighterCore | null> {
  let ready = loaded.get(language);
  if (!ready) {
    shared ??= start();
    ready = shared.then(async (core) => {
      await core.loadLanguage(LANGUAGES[language]());
      return core;
    }).catch(() => {
      // Without a connection the code stays plain, and the next block tries again.
      loaded.delete(language);
      return null;
    });
    loaded.set(language, ready);
  }
  return ready;
}

/** Loads a language once. Null when it is not known or could not be loaded: show `plainLines` then. */
export async function createCodeHighlighter(name: string): Promise<CodeHighlighter | null> {
  const language = languageOf(name);
  const core = language && (await load(language));
  if (!core) return null;

  interface Line {
    source: string;
    tokens: CodeLine;
    after: GrammarState | undefined;
  }
  let lines: Line[] = [];
  let result: readonly CodeLine[] = [];

  return {
    update(code) {
      const sources = linesOf(code);
      let same = 0;
      while (same < lines.length && same < sources.length && lines[same]!.source === sources[same]) same += 1;
      if (same === lines.length && same === sources.length) return result;

      const next = lines.slice(0, same);
      for (const source of sources.slice(same)) {
        const before = next.at(-1)?.after;
        if (source.length > LONGEST_LINE) {
          next.push({ source, tokens: plain(source), after: before });
          continue;
        }
        const themed = core.codeToTokensBase(source, { lang: language, theme: THEME, grammarState: before });
        const tokens = (themed[0] ?? []).map((token): CodeToken => {
          const kind = /^var\(--token-([a-z-]+)\)$/.exec(token.color ?? '')?.[1];
          return { text: token.content, kind: kind && KINDS.has(kind) ? (kind as CodeTokenKind) : 'plain' };
        });
        next.push({ source, tokens, after: core.getLastGrammarState(themed) });
      }
      lines = next;
      result = next.map((line) => line.tokens);
      return result;
    },
  };
}
