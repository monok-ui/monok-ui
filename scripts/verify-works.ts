import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss, { type AtRule, type ChildNode, type Declaration, type Rule } from 'postcss';
import ts from 'typescript';
import type { CheckDiagnostic as Diagnostic, CheckResult } from './verify-agent-notes.js';

const SKIP_DIRS = new Set(['dist', 'node_modules', '.git', 'generated']);
const WORK_CONTAINERS = ['styles', 'components'] as const;
const PREFIX_RE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const ICON_GLYPHS = ['▾', '▴', '▸', '◂', '×', '✕', '✓', '✔', '‹', '›', '←', '→', '↑', '↓', '⋯', '☰', '★'] as const;
const FORBIDDEN_PACKAGES = new Set([
  '@monok-ui/react',
  '@monok-ui/vue',
  '@monok-ui/angular',
  '@monok-ui/react-native',
  '@monok-ui/mp',
  '@monok-ui/wc',
  '@monok-ui/styles',
]);
const CONTAINER_TYPE_KEYWORDS = new Set(['none', 'normal', 'size', 'inline-size', 'scroll-state']);
const VIEW_TRANSITION_KEYWORDS = new Set(['none', 'auto', 'match-element']);
const MONOK_GRAPHIC_RE = /monok-graphic\s*:(.*)/;

const NAMED_HTML_ENTITIES: Record<string, string> = {
  times: '×',
  check: '✓',
  checkmark: '✓',
  lsaquo: '‹',
  rsaquo: '›',
  larr: '←',
  rarr: '→',
  uarr: '↑',
  darr: '↓',
  triangledown: '▾',
  dtrif: '▾',
  triangle: '▴',
  utrif: '▴',
  triangleright: '▸',
  rtrif: '▸',
  triangleleft: '◂',
  ltrif: '◂',
  ctdot: '⋯',
  bigstar: '★',
  starf: '★',
};

interface WorkInfo {
  folderName: string;
  container: (typeof WORK_CONTAINERS)[number];
  dir: string;
  relDir: string;
  prefix: string;
  pascalPrefix: string;
  packageName?: string;
}

interface CommentAnnotation {
  line: number; // 1-based line where the comment ends
  text: string;
}

function toPascalCase(kebab: string): string {
  return kebab
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function isGeneratedFile(fileName: string): boolean {
  return /\.generated\./.test(fileName) || /^generated[-.]/.test(fileName);
}

function collectFiles(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      collectFiles(path.join(dir, entry.name), acc);
    } else if (entry.isFile() && !isGeneratedFile(entry.name)) {
      acc.push(path.join(dir, entry.name));
    }
  }
  return acc;
}

function hasCssPrefix(name: string, prefix: string): boolean {
  const base = `mk-${prefix}`;
  return name === base || name.startsWith(`${base}-`);
}

function hasCssVarPrefix(name: string, prefix: string): boolean {
  return name.startsWith(`--mk-${prefix}-`);
}

function hasPascalPrefix(name: string, fullPrefix: string): boolean {
  if (!name.startsWith(fullPrefix)) return false;
  const next = name.charAt(fullPrefix.length);
  return next === '' || !/[a-z]/.test(next);
}

function decodeHtmlEntities(input: string): string {
  return input.replace(/&(?:#([0-9]+)|#[xX]([0-9a-fA-F]+)|([a-zA-Z]+));/g, (full, dec, hex, named) => {
    if (dec) {
      const cp = Number.parseInt(dec, 10);
      return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }
    if (hex) {
      const cp = Number.parseInt(hex, 16);
      return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }
    if (named) {
      return NAMED_HTML_ENTITIES[named.toLowerCase()] ?? full;
    }
    return full;
  });
}

function decodeCssEscapes(input: string): string {
  return input.replace(/\\([0-9a-fA-F]{1,6})\s?|\\(.)/g, (full, hex, escaped) => {
    if (hex) {
      const cp = Number.parseInt(hex, 16);
      return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }
    return escaped ?? full;
  });
}

function findIconGlyph(text: string): string | null {
  for (const glyph of ICON_GLYPHS) {
    if (text.includes(glyph)) return glyph;
  }
  return null;
}

function buildGraphicAnnotationLines(
  comments: CommentAnnotation[],
  relFile: string,
  diagnostics: Diagnostic[]
): Set<number> {
  const validLines = new Set<number>();
  for (const comment of comments) {
    const match = comment.text.match(MONOK_GRAPHIC_RE);
    if (!match) continue;
    const reason = (match[1] ?? '').trim();
    if (!reason) {
      diagnostics.push({
        file: relFile,
        line: comment.line,
        message: 'Empty "monok-graphic:" reason. Describe what the non-icon graphic represents (e.g. "monok-graphic: bars of the waveform").',
      });
    } else {
      validLines.add(comment.line);
    }
  }
  return validLines;
}

function isLineAnnotated(line1Based: number, lines: string[], validLines: Set<number>): boolean {
  if (validLines.has(line1Based)) return true;
  for (let prev = line1Based - 1; prev >= 1; prev -= 1) {
    const text = (lines[prev - 1] ?? '').trim();
    if (text === '') continue;
    return validLines.has(prev);
  }
  return false;
}

function lineOfOffset(text: string, offset: number): number {
  let line = 1;
  for (let i = 0; i < offset && i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function splitTopLevel(input: string, separator: string): string[] {
  const parts: string[] = [];
  let depthParen = 0;
  let depthBracket = 0;
  let quote: string | null = null;
  let start = 0;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i]!;
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '(') {
      depthParen += 1;
    } else if (ch === ')') {
      depthParen = Math.max(0, depthParen - 1);
    } else if (ch === '[') {
      depthBracket += 1;
    } else if (ch === ']') {
      depthBracket = Math.max(0, depthBracket - 1);
    } else if (ch === separator && depthParen === 0 && depthBracket === 0) {
      parts.push(input.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = input.slice(start).trim();
  if (tail.length > 0) parts.push(tail);
  return parts;
}

function stripQuotesAndBrackets(selector: string): string {
  let out = '';
  let quote: string | null = null;
  let bracket = 0;
  for (let i = 0; i < selector.length; i += 1) {
    const ch = selector[i]!;
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = null;
      out += ' ';
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ' ';
    } else if (ch === '[') {
      bracket += 1;
      out += ' ';
    } else if (ch === ']') {
      bracket = Math.max(0, bracket - 1);
      out += ' ';
    } else {
      out += bracket > 0 ? ' ' : ch;
    }
  }
  return out;
}

function extractClasses(selector: string): string[] {
  const cleaned = stripQuotesAndBrackets(selector);
  const classes: string[] = [];
  const re = /\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g;
  for (const m of cleaned.matchAll(re)) {
    classes.push(m[1]!);
  }
  return classes;
}

function extractFunctionalPseudos(
  selector: string,
  fnNames: string[]
): { functions: Array<{ name: string; args: string }>; outer: string } {
  const functions: Array<{ name: string; args: string }> = [];
  let outer = '';
  let i = 0;
  let quote: string | null = null;
  let bracket = 0;

  while (i < selector.length) {
    const ch = selector[i]!;
    if (quote) {
      outer += ch;
      if (ch === '\\' && i + 1 < selector.length) {
        outer += selector[i + 1]!;
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      outer += ch;
      i += 1;
      continue;
    }
    if (ch === '[') {
      bracket += 1;
      outer += ch;
      i += 1;
      continue;
    }
    if (ch === ']') {
      bracket = Math.max(0, bracket - 1);
      outer += ch;
      i += 1;
      continue;
    }

    let matched: string | null = null;
    if (bracket === 0) {
      for (const name of fnNames) {
        const token = `:${name}(`;
        if (selector.startsWith(token, i)) {
          matched = name;
          break;
        }
      }
    }
    if (!matched) {
      outer += ch;
      i += 1;
      continue;
    }

    const openIdx = i + matched.length + 1;
    let depth = 1;
    let j = openIdx + 1;
    let innerQuote: string | null = null;
    while (j < selector.length && depth > 0) {
      const innerCh = selector[j]!;
      if (innerQuote) {
        if (innerCh === '\\') j += 1;
        else if (innerCh === innerQuote) innerQuote = null;
      } else if (innerCh === '"' || innerCh === "'") {
        innerQuote = innerCh;
      } else if (innerCh === '(') {
        depth += 1;
      } else if (innerCh === ')') {
        depth -= 1;
      }
      j += 1;
    }
    const args = selector.slice(openIdx + 1, j - 1);
    functions.push({ name: matched, args });
    outer += ' ';
    i = j;
  }

  return { functions, outer };
}

function selectorMatchesWork(selector: string, prefix: string): boolean {
  const trimmed = selector.trim();
  if (!trimmed) return true;

  // Classes inside :has() and :not() never prove that the matched element belongs to this work.
  // Only direct classes outside those pseudo-functions, or :is()/:where() where every branch
  // matches the work, satisfy the requirement.
  const { functions, outer } = extractFunctionalPseudos(trimmed, ['is', 'where', 'has', 'not']);
  if (extractClasses(outer).some((cls) => hasCssPrefix(cls, prefix))) {
    return true;
  }
  for (const fn of functions) {
    if (fn.name !== 'is' && fn.name !== 'where') continue;
    const branches = splitTopLevel(fn.args, ',');
    if (branches.length > 0 && branches.every((branch) => selectorMatchesWork(branch, prefix))) {
      return true;
    }
  }
  return false;
}

function lineOf(node: { source?: { start?: { line: number } } }, lineOffset = 0): number | undefined {
  const line = node.source?.start?.line;
  return line === undefined ? undefined : line + lineOffset;
}

function checkImportSpecifier(
  work: WorkInfo,
  allWorks: WorkInfo[],
  filePath: string,
  relFile: string,
  specifier: string,
  line: number,
  diagnostics: Diagnostic[]
): void {
  const otherWorks = allWorks.filter((w) => w.dir !== work.dir);

  if (specifier.startsWith('.')) {
    const resolved = path.resolve(path.dirname(filePath), specifier);
    const workRoot = path.resolve(work.dir);
    if (resolved !== workRoot && !resolved.startsWith(workRoot + path.sep)) {
      diagnostics.push({
        file: relFile,
        line,
        message: `Relative import "${specifier}" leaves the work folder "${work.relDir}". Works must be self-contained; copy what you need or import from optional tools.`,
      });
    }
    return;
  }

  for (const forbidden of FORBIDDEN_PACKAGES) {
    if (specifier === forbidden || specifier.startsWith(`${forbidden}/`)) {
      diagnostics.push({
        file: relFile,
        line,
        message: `Forbidden import "${specifier}". Works must not import legacy framework/style packages; use @monok-ui/core, @monok-ui/dom, or @monok-ui/adapters instead.`,
      });
      return;
    }
  }

  if (/^@monok-ui\/design-/.test(specifier)) {
    diagnostics.push({
      file: relFile,
      line,
      message: `Forbidden import "${specifier}". Works must not import design packs; keep styles inside this work.`,
    });
    return;
  }

  for (const other of otherWorks) {
    const otherPkg = other.packageName ?? `@monok-ui/${other.folderName}`;
    if (
      specifier === otherPkg ||
      specifier.startsWith(`${otherPkg}/`) ||
      specifier === `@monok-ui/${other.folderName}` ||
      specifier.startsWith(`@monok-ui/${other.folderName}/`)
    ) {
      diagnostics.push({
        file: relFile,
        line,
        message: `Cross-work import "${specifier}" from "${other.relDir}" is forbidden. Works must never import each other; duplicate the part or move shared behavior into an optional tool.`,
      });
      return;
    }
  }
}

function verifyCssContent(
  work: WorkInfo,
  allWorks: WorkInfo[],
  filePath: string,
  raw: string,
  relFile: string,
  diagnostics: Diagnostic[],
  lineOffset = 0
): void {
  let root: postcss.Root;
  try {
    root = postcss.parse(raw, { from: filePath });
  } catch (err) {
    diagnostics.push({
      file: relFile,
      line: lineOffset > 0 ? lineOffset + 1 : undefined,
      message: `Failed to parse CSS with PostCSS: ${err instanceof Error ? err.message : String(err)}. Fix the CSS syntax error.`,
    });
    return;
  }

  const lines = raw.split(/\r?\n/);
  const comments: CommentAnnotation[] = [];
  root.walkComments((comment) => {
    const endLine = comment.source?.end?.line ?? comment.source?.start?.line ?? 1;
    comments.push({ line: endLine, text: comment.text });
  });
  const graphicLines = buildGraphicAnnotationLines(comments, relFile, diagnostics);

  const walk = (nodes: ChildNode[] | undefined, inKeyframeOrDescriptor: boolean, parentHasWorkClass: boolean) => {
    if (!nodes) return;
    for (const node of nodes) {
      if (node.type === 'atrule') {
        const at = node as AtRule;
        const name = at.name.toLowerCase();
        const params = at.params.trim();

        if (name === 'import') {
          const m = params.match(/^(?:url\s*\(\s*)?['"]?([^'")\s;]+)['"]?\)?/i);
          const spec = m?.[1];
          if (spec && !/^(?:https?:|data:|#)/i.test(spec)) {
            checkImportSpecifier(work, allWorks, filePath, relFile, spec, lineOf(at, lineOffset) ?? 1, diagnostics);
          }
          continue;
        }
        if (name === 'keyframes') {
          if (!hasCssPrefix(params, work.prefix)) {
            diagnostics.push({
              file: relFile,
              line: lineOf(at, lineOffset),
              message: `@keyframes "${params}" is missing work prefix "mk-${work.prefix}-". Rename it to "mk-${work.prefix}-${params}".`,
            });
          }
          walk(at.nodes, true, true);
          continue;
        }
        if (name === 'property') {
          if (!hasCssVarPrefix(params, work.prefix)) {
            diagnostics.push({
              file: relFile,
              line: lineOf(at, lineOffset),
              message: `@property "${params}" is missing work prefix "--mk-${work.prefix}-". Rename it to start with "--mk-${work.prefix}-".`,
            });
          }
          walk(at.nodes, true, true);
          continue;
        }
        if (name === 'container') {
          const leading = params.split(/[\s(]/)[0] ?? '';
          if (leading && !['not', 'and', 'or', 'style', 'scroll-state'].includes(leading)) {
            if (!hasCssPrefix(leading, work.prefix)) {
              diagnostics.push({
                file: relFile,
                line: lineOf(at, lineOffset),
                message: `@container name "${leading}" is missing work prefix "mk-${work.prefix}-". Prefix it with "mk-${work.prefix}-".`,
              });
            }
          }
          walk(at.nodes, inKeyframeOrDescriptor, parentHasWorkClass);
          continue;
        }
        if (name === 'layer') {
          if (params) {
            for (const layerName of splitTopLevel(params, ',')) {
              if (!layerName.startsWith('monok.')) {
                diagnostics.push({
                  file: relFile,
                  line: lineOf(at, lineOffset),
                  message: `@layer "${layerName}" must start with "monok.". Rename it to "monok.${layerName}".`,
                });
              }
            }
          }
          walk(at.nodes, inKeyframeOrDescriptor, parentHasWorkClass);
          continue;
        }
        if (name === 'font-face') {
          for (const child of at.nodes ?? []) {
            if (child.type === 'decl' && child.prop.toLowerCase() === 'font-family') {
              const family = child.value.trim().replace(/^['"]|['"]$/g, '');
              if (!hasCssPrefix(family, work.prefix)) {
                diagnostics.push({
                  file: relFile,
                  line: lineOf(child, lineOffset),
                  message: `@font-face family "${family}" is missing work prefix "mk-${work.prefix}-". Rename it to start with "mk-${work.prefix}-".`,
                });
              }
            }
          }
          continue;
        }
        walk(at.nodes, inKeyframeOrDescriptor, parentHasWorkClass);
      } else if (node.type === 'rule') {
        const rule = node as Rule;
        if (!inKeyframeOrDescriptor) {
          const selectors = splitTopLevel(rule.selector, ',');
          let allMatch = true;
          for (const sel of selectors) {
            for (const cls of extractClasses(sel)) {
              if (!hasCssPrefix(cls, work.prefix)) {
                diagnostics.push({
                  file: relFile,
                  line: lineOf(rule, lineOffset),
                  message: `CSS class ".${cls}" does not match prefix "mk-${work.prefix}". Rename it to ".mk-${work.prefix}" or ".mk-${work.prefix}-...".`,
                });
              }
            }
            if (!parentHasWorkClass && !selectorMatchesWork(sel, work.prefix)) {
              allMatch = false;
              diagnostics.push({
                file: relFile,
                line: lineOf(rule, lineOffset),
                message: `Selector "${sel}" must include at least one ".mk-${work.prefix}" class so it does not style bare elements, ":root", or "*". Scope it under a prefixed class.`,
              });
            }
          }
          walk(rule.nodes, false, parentHasWorkClass || allMatch);
        } else {
          walk(rule.nodes, true, true);
        }
      } else if (node.type === 'decl') {
        const decl = node as Declaration;
        const prop = decl.prop;
        const lower = prop.toLowerCase();
        const val = decl.value.trim();
        const localLine = decl.source?.start?.line ?? 1;
        const reportLine = localLine + lineOffset;
        const annotated = isLineAnnotated(localLine, lines, graphicLines);

        if (prop.startsWith('--') && !hasCssVarPrefix(prop, work.prefix)) {
          diagnostics.push({
            file: relFile,
            line: reportLine,
            message: `Custom property "${prop}" must start with "--mk-${work.prefix}-". Rename it to carry the work prefix.`,
          });
        } else if (lower === 'view-transition-name') {
          if (!VIEW_TRANSITION_KEYWORDS.has(val) && !hasCssPrefix(val, work.prefix)) {
            diagnostics.push({
              file: relFile,
              line: reportLine,
              message: `view-transition-name "${val}" must start with "mk-${work.prefix}-". Rename it to carry the work prefix.`,
            });
          }
        } else if (lower === 'anchor-name') {
          for (const token of val.split(/[\s,]+/).filter(Boolean)) {
            if (token === 'none') continue;
            if (!hasCssVarPrefix(token, work.prefix)) {
              diagnostics.push({
                file: relFile,
                line: reportLine,
                message: `anchor-name "${token}" must start with "--mk-${work.prefix}-". Rename it to carry the work prefix.`,
              });
            }
          }
        } else if (lower === 'container-name' || lower === 'container') {
          const namesPart = lower === 'container' ? (val.split('/')[0] ?? '') : val;
          for (const token of namesPart.split(/\s+/).filter(Boolean)) {
            if (CONTAINER_TYPE_KEYWORDS.has(token)) continue;
            if (!hasCssPrefix(token, work.prefix)) {
              diagnostics.push({
                file: relFile,
                line: reportLine,
                message: `container-name "${token}" must start with "mk-${work.prefix}-". Rename it to carry the work prefix.`,
              });
            }
          }
        }

        // Check relative url(...) imports inside CSS declarations.
        for (const m of val.matchAll(/url\s*\(\s*['"]?([^'")\s]+)['"]?\s*\)/gi)) {
          const spec = m[1]!;
          if (/^(?:https?:|data:|#)/i.test(spec) || !spec.startsWith('.')) continue;
          checkImportSpecifier(work, allWorks, filePath, relFile, spec, reportLine, diagnostics);
        }

        // Check data:image/svg+xml and decoded unicode escapes / glyph chars via PostCSS AST.
        const decoded = decodeCssEscapes(val);
        if (!annotated && (/data:image\/svg\+xml/i.test(val) || /data:image\/svg\+xml/i.test(decoded))) {
          diagnostics.push({
            file: relFile,
            line: reportLine,
            message: 'Inline "data:image/svg+xml" is forbidden for icons. Use Lucide icons instead, or add a "monok-graphic: <reason>" comment directly above if it is a non-icon graphic.',
          });
        }
        const glyph = findIconGlyph(decoded);
        if (glyph) {
          diagnostics.push({
            file: relFile,
            line: reportLine,
            message: `Character "${glyph}" looks like an icon glyph. Replace it with the matching Lucide icon.`,
          });
        }
      }
    }
  };

  walk(root.nodes, false, false);
}

function verifyAngularSelector(
  work: WorkInfo,
  selector: string,
  relFile: string,
  line: number,
  diagnostics: Diagnostic[]
): void {
  const expectedAttrPrefix = `mk${work.pascalPrefix}`;
  const branches = splitTopLevel(selector, ',');
  for (const branch of branches) {
    const attrs = [...branch.matchAll(/\[([a-zA-Z0-9_-]+)(?:=[^\]]*)?\]/g)];
    const bareTag = branch.replace(/\[[^\]]*\]/g, '').trim().split(/[.#:\s]/)[0] ?? '';

    const tagPrefixed = bareTag !== '' && hasCssPrefix(bareTag, work.prefix);
    const hasPrefixedAttr = attrs.some((a) => hasPascalPrefix(a[1]!, expectedAttrPrefix));

    if (bareTag && !tagPrefixed && !hasPrefixedAttr) {
      diagnostics.push({
        file: relFile,
        line,
        message: `Angular selector "${branch}" must use element "mk-${work.prefix}-..." or attribute "[${expectedAttrPrefix}...]". Add the work prefix to avoid tag clashes.`,
      });
    }
    if (!bareTag && !hasPrefixedAttr) {
      diagnostics.push({
        file: relFile,
        line,
        message: `Angular attribute selector "${branch}" must start with "${expectedAttrPrefix}". Rename it to carry the work prefix.`,
      });
    }
    for (const a of attrs) {
      const attrName = a[1]!;
      if (!a[0]!.includes('=') && !hasPascalPrefix(attrName, expectedAttrPrefix)) {
        diagnostics.push({
          file: relFile,
          line,
          message: `Angular attribute selector "[${attrName}]" must start with "${expectedAttrPrefix}". Rename it to carry the work prefix.`,
        });
      }
    }
  }
}

function scriptKindForExt(ext: string): ts.ScriptKind {
  if (ext === '.tsx') return ts.ScriptKind.TSX;
  if (ext === '.jsx') return ts.ScriptKind.JSX;
  if (ext === '.js' || ext === '.mjs' || ext === '.cjs') return ts.ScriptKind.JS;
  return ts.ScriptKind.TS;
}

function collectTsComments(sf: ts.SourceFile, raw: string): CommentAnnotation[] {
  const seen = new Set<number>();
  const comments: CommentAnnotation[] = [];

  const recordRanges = (ranges: ts.CommentRange[] | undefined) => {
    if (!ranges) return;
    for (const range of ranges) {
      if (seen.has(range.pos)) continue;
      seen.add(range.pos);
      const slice = raw.slice(range.pos, range.end);
      const body =
        range.kind === ts.SyntaxKind.SingleLineCommentTrivia
          ? slice.replace(/^\/\//, '')
          : slice.replace(/^\/\*/, '').replace(/\*\/$/, '');
      const endLine = sf.getLineAndCharacterOfPosition(range.end).line + 1;
      comments.push({ line: endLine, text: body });
    }
  };

  const visit = (node: ts.Node) => {
    recordRanges(ts.getLeadingCommentRanges(raw, node.pos));
    recordRanges(ts.getTrailingCommentRanges(raw, node.end));
    // JSX empty comment expressions `{/* ... */}` hold trivia inside `{` and `}`.
    if (ts.isJsxExpression(node) && !node.expression) {
      const innerStart = node.getStart(sf) + 1;
      recordRanges(ts.getTrailingCommentRanges(raw, innerStart));
      recordRanges(ts.getLeadingCommentRanges(raw, innerStart));
    }
    ts.forEachChild(node, visit);
  };

  visit(sf);
  recordRanges(ts.getLeadingCommentRanges(raw, sf.endOfFileToken.pos));
  return comments;
}

function getPropertyNameText(name: ts.PropertyName): string | null {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) return name.text;
  return null;
}

function isSvgImport(spec: string): boolean {
  return spec === 'react-native-svg' || spec.startsWith('react-native-svg/');
}

function verifyTsContent(
  work: WorkInfo,
  allWorks: WorkInfo[],
  filePath: string,
  raw: string,
  relFile: string,
  ext: string,
  diagnostics: Diagnostic[],
  options: { checkImports: boolean; checkAngular: boolean; lineOffset?: number }
): void {
  const lineOffset = options.lineOffset ?? 0;
  const sf = ts.createSourceFile(filePath, raw, ts.ScriptTarget.Latest, true, scriptKindForExt(ext));
  const lines = raw.split(/\r?\n/);
  const comments = collectTsComments(sf, raw);
  const rawGraphicDiagnostics: Diagnostic[] = [];
  const graphicLines = buildGraphicAnnotationLines(comments, relFile, rawGraphicDiagnostics);
  for (const d of rawGraphicDiagnostics) {
    diagnostics.push({ ...d, line: d.line === undefined ? undefined : d.line + lineOffset });
  }

  const lineOfNode = (node: ts.Node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
  const annotatedAt = (localLine: number) => isLineAnnotated(localLine, lines, graphicLines);

  const checkTextValue = (text: string, localLine: number) => {
    const reportLine = localLine + lineOffset;
    const annotated = annotatedAt(localLine);
    const decoded = decodeHtmlEntities(text);

    if (!annotated && (/data:image\/svg\+xml/i.test(text) || /data:image\/svg\+xml/i.test(decoded))) {
      diagnostics.push({
        file: relFile,
        line: reportLine,
        message: 'Inline "data:image/svg+xml" is forbidden for icons. Use Lucide icons instead, or add a "monok-graphic: <reason>" comment directly above if it is a non-icon graphic.',
      });
    }
    // Allow empty @lucide/angular icon directive tags such as <svg lucidePlay ...></svg> or <svg [lucideIcon]="..." ...></svg>.
    const withoutLucideAngular = decoded.replace(
      /<svg\s+(?:lucide[A-Z]\w*|\[lucideIcon\]="[^"]*")(?:\s+[^>]*)?>\s*<\/svg>/g,
      ''
    );
    if (!annotated && /<svg\b/i.test(withoutLucideAngular)) {
      diagnostics.push({
        file: relFile,
        line: reportLine,
        message: 'Hand-drawn "<svg" is forbidden for icons. Use Lucide icons instead, or add a "monok-graphic: <reason>" comment directly above if it is a non-icon graphic.',
      });
    }
    const glyph = findIconGlyph(decoded);
    if (glyph) {
      diagnostics.push({
        file: relFile,
        line: reportLine,
        message: `Character "${glyph}" looks like an icon glyph. Replace it with the matching Lucide icon.`,
      });
    }
  };

  const checkSpecifier = (spec: string, localLine: number) => {
    const reportLine = localLine + lineOffset;
    if (options.checkImports) {
      checkImportSpecifier(work, allWorks, filePath, relFile, spec, reportLine, diagnostics);
    }
    if (isSvgImport(spec) && !annotatedAt(localLine)) {
      diagnostics.push({
        file: relFile,
        line: reportLine,
        message: 'Direct "react-native-svg" import is forbidden for icons. Use "lucide-react-native" instead, or add a "monok-graphic: <reason>" comment directly above for non-icon graphics.',
      });
    }
  };

  const visit = (node: ts.Node) => {
    // 1. Imports / exports
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      checkSpecifier(node.moduleSpecifier.text, lineOfNode(node));
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      checkSpecifier(node.moduleSpecifier.text, lineOfNode(node));
    }

    // 2. Angular @Component / @Directive selectors
    if (options.checkAngular && ts.isClassDeclaration(node)) {
      const decorators = ts.getDecorators(node) ?? [];
      for (const dec of decorators) {
        if (!ts.isCallExpression(dec.expression) || !ts.isIdentifier(dec.expression.expression)) continue;
        const decName = dec.expression.expression.text;
        if (decName !== 'Component' && decName !== 'Directive') continue;
        const firstArg = dec.expression.arguments[0];
        if (!firstArg || !ts.isObjectLiteralExpression(firstArg)) continue;
        for (const prop of firstArg.properties) {
          if (!ts.isPropertyAssignment(prop)) continue;
          if (getPropertyNameText(prop.name) !== 'selector') continue;
          if (ts.isStringLiteral(prop.initializer) || ts.isNoSubstitutionTemplateLiteral(prop.initializer)) {
            verifyAngularSelector(work, prop.initializer.text, relFile, lineOfNode(prop) + lineOffset, diagnostics);
          }
        }
      }
    }

    // 3. JSX <svg>
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      if (node.tagName.getText(sf).toLowerCase() === 'svg') {
        const localLine = lineOfNode(node);
        if (!annotatedAt(localLine)) {
          diagnostics.push({
            file: relFile,
            line: localLine + lineOffset,
            message: 'Hand-drawn "<svg" is forbidden for icons. Use Lucide icons instead, or add a "monok-graphic: <reason>" comment directly above if it is a non-icon graphic.',
          });
        }
      }
    }

    // 4. Call expressions: import(), require(), h('svg'), createElementNS()
    if (ts.isCallExpression(node)) {
      const localLine = lineOfNode(node);
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        const arg = node.arguments[0];
        if (arg && ts.isStringLiteral(arg)) checkSpecifier(arg.text, localLine);
      } else if (ts.isIdentifier(node.expression) && node.expression.text === 'require') {
        const arg = node.arguments[0];
        if (arg && ts.isStringLiteral(arg)) checkSpecifier(arg.text, localLine);
      } else if (ts.isIdentifier(node.expression) && node.expression.text === 'h') {
        const arg = node.arguments[0];
        if (arg && ts.isStringLiteral(arg) && arg.text.toLowerCase() === 'svg' && !annotatedAt(localLine)) {
          diagnostics.push({
            file: relFile,
            line: localLine + lineOffset,
            message: 'Hand-drawn "h(\'svg\')" is forbidden for icons. Use Lucide icons instead, or add a "monok-graphic: <reason>" comment directly above if it is a non-icon graphic.',
          });
        }
      } else if (
        (ts.isIdentifier(node.expression) && node.expression.text === 'createElementNS') ||
        (ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'createElementNS')
      ) {
        if (!annotatedAt(localLine)) {
          diagnostics.push({
            file: relFile,
            line: localLine + lineOffset,
            message: 'Hand-drawn "createElementNS" is forbidden for icons. Use Lucide icons instead, or add a "monok-graphic: <reason>" comment directly above if it is a non-icon graphic.',
          });
        }
      }
    }

    // 5. Strings, template literals, and JSX text (node.text already decodes \uXXXX, \u{...}, \xXX).
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      // Skip module specifiers already handled above.
      const parent = node.parent;
      const isModuleSpecifier =
        (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent)) && parent.moduleSpecifier === node;
      if (!isModuleSpecifier) {
        checkTextValue(node.text, lineOfNode(node));
      }
    } else if (ts.isJsxText(node)) {
      const localLine = sf.getLineAndCharacterOfPosition(node.pos).line + 1;
      // Only check non-whitespace text; compute line of the first glyph/svg match when present.
      const decoded = decodeHtmlEntities(node.getText(sf));
      const glyph = findIconGlyph(decoded);
      if (glyph) {
        diagnostics.push({
          file: relFile,
          line: localLine + lineOffset,
          message: `Character "${glyph}" looks like an icon glyph. Replace it with the matching Lucide icon.`,
        });
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(sf);
}

function stripHtmlCommentsKeepLines(source: string): { stripped: string; comments: CommentAnnotation[] } {
  const comments: CommentAnnotation[] = [];
  let out = '';
  let i = 0;
  while (i < source.length) {
    if (source.startsWith('<!--', i)) {
      const end = source.indexOf('-->', i + 4);
      const stop = end === -1 ? source.length : end + 3;
      const text = source.slice(i + 4, end === -1 ? source.length : end);
      const endLine = lineOfOffset(source, stop);
      comments.push({ line: endLine, text });
      out += source.slice(i, stop).replace(/[^\n]/g, ' ');
      i = stop;
      continue;
    }
    out += source[i]!;
    i += 1;
  }
  return { stripped: out, comments };
}

function verifyHtmlMarkup(
  raw: string,
  relFile: string,
  diagnostics: Diagnostic[],
  lineOffset = 0
): void {
  const { stripped, comments } = stripHtmlCommentsKeepLines(raw);
  const rawGraphicDiagnostics: Diagnostic[] = [];
  const graphicLines = buildGraphicAnnotationLines(comments, relFile, rawGraphicDiagnostics);
  for (const d of rawGraphicDiagnostics) {
    diagnostics.push({ ...d, line: d.line === undefined ? undefined : d.line + lineOffset });
  }

  const lines = stripped.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const localLine = i + 1;
    const line = lines[i]!;
    const reportLine = localLine + lineOffset;
    const annotated = isLineAnnotated(localLine, lines, graphicLines);
    const decoded = decodeHtmlEntities(line);

    if (!annotated && /<svg\b/i.test(line)) {
      diagnostics.push({
        file: relFile,
        line: reportLine,
        message: 'Hand-drawn "<svg" is forbidden for icons. Use Lucide icons instead, or add a "monok-graphic: <reason>" comment directly above if it is a non-icon graphic.',
      });
    }
    if (!annotated && /data:image\/svg\+xml/i.test(decoded)) {
      diagnostics.push({
        file: relFile,
        line: reportLine,
        message: 'Inline "data:image/svg+xml" is forbidden for icons. Use Lucide icons instead, or add a "monok-graphic: <reason>" comment directly above if it is a non-icon graphic.',
      });
    }
    const glyph = findIconGlyph(decoded);
    if (glyph) {
      diagnostics.push({
        file: relFile,
        line: reportLine,
        message: `Character "${glyph}" looks like an icon glyph. Replace it with the matching Lucide icon.`,
      });
    }
  }
}

interface VueBlock {
  tag: 'template' | 'script' | 'style';
  attrs: string;
  content: string;
  lineOffset: number; // 0-based number of lines before content starts
}

function splitVueSfc(raw: string): VueBlock[] {
  const blocks: VueBlock[] = [];
  let i = 0;
  while (i < raw.length) {
    const openMatch = raw.slice(i).match(/^<(template|script|style)(\s[^>]*)?>/i);
    if (!openMatch) {
      const nextNewline = raw.indexOf('\n', i);
      if (nextNewline === -1) break;
      i = nextNewline + 1;
      continue;
    }

    const tag = openMatch[1]!.toLowerCase() as VueBlock['tag'];
    const attrs = openMatch[2] ?? '';
    const contentStart = i + openMatch[0].length;
    const lineOffset = lineOfOffset(raw, contentStart) - 1;

    // Match nested tags of the same kind (e.g. <template v-if="..."> inside <template>).
    const tagRe = new RegExp(`<(\\/?)${tag}(?:\\s[^>]*)?(\\/?)>`, 'gi');
    tagRe.lastIndex = contentStart;
    let depth = 1;
    let closeStart = raw.length;
    let closeEnd = raw.length;
    let m: RegExpExecArray | null;
    while ((m = tagRe.exec(raw)) !== null) {
      const isClose = m[1] === '/';
      const isSelfClose = m[2] === '/';
      if (isClose) {
        depth -= 1;
        if (depth === 0) {
          closeStart = m.index;
          closeEnd = tagRe.lastIndex;
          break;
        }
      } else if (!isSelfClose) {
        depth += 1;
      }
    }

    blocks.push({
      tag,
      attrs,
      content: raw.slice(contentStart, closeStart),
      lineOffset,
    });
    i = closeEnd;
  }
  return blocks;
}

function verifyVueFile(
  work: WorkInfo,
  allWorks: WorkInfo[],
  filePath: string,
  raw: string,
  relFile: string,
  diagnostics: Diagnostic[]
): void {
  const blocks = splitVueSfc(raw);
  for (const block of blocks) {
    if (block.tag === 'script') {
      const langMatch = block.attrs.match(/\blang\s*=\s*['"]?([a-zA-Z]+)['"]?/i);
      const lang = (langMatch?.[1] ?? 'js').toLowerCase();
      const ext = lang === 'tsx' ? '.tsx' : lang === 'jsx' ? '.jsx' : lang === 'ts' ? '.ts' : '.js';
      verifyTsContent(work, allWorks, filePath, block.content, relFile, ext, diagnostics, {
        checkImports: true,
        checkAngular: false,
        lineOffset: block.lineOffset,
      });
    } else if (block.tag === 'style') {
      verifyCssContent(work, allWorks, filePath, block.content, relFile, diagnostics, block.lineOffset);
    } else if (block.tag === 'template') {
      verifyHtmlMarkup(block.content, relFile, diagnostics, block.lineOffset);
    }
  }
}

function stripNativeCommentsKeepLines(source: string): string {
  let out = '';
  let i = 0;
  let quote: string | null = null;
  while (i < source.length) {
    const ch = source[i]!;
    const next = source[i + 1];
    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < source.length) {
        out += source[i + 1]!;
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2);
      const stop = end === -1 ? source.length : end + 2;
      out += source.slice(i, stop).replace(/[^\n]/g, ' ');
      i = stop;
      continue;
    }
    if (ch === '/' && next === '/') {
      const end = source.indexOf('\n', i + 2);
      const stop = end === -1 ? source.length : end;
      out += ' '.repeat(stop - i);
      i = stop;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function verifyNativeFile(
  work: WorkInfo,
  allWorks: WorkInfo[],
  raw: string,
  relFile: string,
  checkDeclarations: boolean,
  diagnostics: Diagnostic[]
): void {
  const stripped = stripNativeCommentsKeepLines(raw);
  const expectedPrefix = `Monok${work.pascalPrefix}`;
  const otherWorks = allWorks.filter((w) => w.dir !== work.dir);
  const lines = stripped.split('\n');
  let depth = 0;

  const declRe =
    /^\s*(?:@[A-Za-z_]\w*(?:\([^)]*\))?\s+)*(?:(?:public|internal|private|fileprivate|protected|open|final|abstract|sealed|data|value|enum|annotation|indirect|actor|override)\s+)*(class|struct|enum|object|interface|protocol)\s+([A-Za-z_][A-Za-z0-9_]*)/;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!;

    // Cross-work native imports
    const impMatch = line.match(/^\s*import\s+([A-Za-z0-9_.]+)/);
    if (impMatch && impMatch[1]) {
      const target = impMatch[1];
      for (const other of otherWorks) {
        const otherPascal = `Monok${other.pascalPrefix}`;
        if (hasPascalPrefix(target.split('.')[0] ?? '', otherPascal)) {
          diagnostics.push({
            file: relFile,
            line: i + 1,
            message: `Cross-work native import "${target}" from "${other.relDir}" is forbidden. Works must never import each other.`,
          });
        }
      }
    }

    if (checkDeclarations) {
      if (depth === 0) {
        const m = line.match(declRe);
        if (m && m[2]) {
          const typeName = m[2];
          if (!hasPascalPrefix(typeName, expectedPrefix)) {
            diagnostics.push({
              file: relFile,
              line: i + 1,
              message: `Top-level ${m[1]} "${typeName}" must start with "${expectedPrefix}". Rename it to carry the work prefix.`,
            });
          }
        }
      }

      for (const nm of line.matchAll(/\bName\s*\(\s*["']([^"']+)["']\s*\)/g)) {
        const expoName = nm[1]!;
        if (!hasPascalPrefix(expoName, expectedPrefix)) {
          diagnostics.push({
            file: relFile,
            line: i + 1,
            message: `Expo module/view Name("${expoName}") must start with "${expectedPrefix}". Rename it to carry the work prefix.`,
          });
        }
      }

      const noStrings = line
        .replace(/"(?:\\.|[^"\\])*"/g, '""')
        .replace(/'(?:\\.|[^'\\])*'/g, "''");
      for (const ch of noStrings) {
        if (ch === '{') depth += 1;
        else if (ch === '}') depth = Math.max(0, depth - 1);
      }
    }
  }
}

export function runVerifyWorks(rootDir: string = process.cwd()): CheckResult {
  const diagnostics: Diagnostic[] = [];
  let checkedCount = 0;
  const works: WorkInfo[] = [];

  for (const container of WORK_CONTAINERS) {
    const containerDir = path.join(rootDir, container);
    if (!fs.existsSync(containerDir)) continue;
    for (const entry of fs.readdirSync(containerDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(containerDir, entry.name);
      const relDir = `${container}/${entry.name}`;
      const manifestPath = path.join(dir, 'manifest.json');
      const pkgPath = path.join(dir, 'package.json');
      const hasManifest = fs.existsSync(manifestPath);
      const hasPkg = fs.existsSync(pkgPath);

      if (!hasManifest && !hasPkg) {
        // Unfinished source material (e.g. styles/nocturne, styles/editorial).
        continue;
      }

      checkedCount += 1;

      if (!hasManifest) {
        diagnostics.push({
          file: `${relDir}/manifest.json`,
          message: `Work "${relDir}" has package.json but is missing manifest.json with a "prefix" field.`,
        });
        continue;
      }
      if (!hasPkg) {
        diagnostics.push({
          file: `${relDir}/package.json`,
          message: `Work "${relDir}" has manifest.json but is missing package.json.`,
        });
        continue;
      }

      let manifest: { prefix?: unknown };
      try {
        manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as { prefix?: unknown };
      } catch (err) {
        diagnostics.push({
          file: `${relDir}/manifest.json`,
          message: `Failed to parse manifest.json: ${err instanceof Error ? err.message : String(err)}. Fix the JSON syntax.`,
        });
        continue;
      }

      const prefix = typeof manifest.prefix === 'string' ? manifest.prefix : '';
      if (!PREFIX_RE.test(prefix)) {
        diagnostics.push({
          file: `${relDir}/manifest.json`,
          message: `Invalid prefix ${JSON.stringify(manifest.prefix)}. Use lowercase letters, digits, and hyphens (e.g. "glass" or "player-card").`,
        });
        continue;
      }

      let packageName: string | undefined;
      const pkgPath = path.join(dir, 'package.json');
      if (fs.existsSync(pkgPath)) {
        try {
          const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as { name?: unknown };
          if (typeof pkg.name === 'string') packageName = pkg.name;
        } catch {
          // Leave packageName undefined if package.json is malformed.
        }
      }

      works.push({
        folderName: entry.name,
        container,
        dir,
        relDir,
        prefix,
        pascalPrefix: toPascalCase(prefix),
        packageName,
      });
    }
  }

  for (let i = 0; i < works.length; i += 1) {
    for (let j = i + 1; j < works.length; j += 1) {
      const a = works[i]!;
      const b = works[j]!;
      if (a.prefix === b.prefix) {
        diagnostics.push({
          file: `${b.relDir}/manifest.json`,
          message: `Prefix "${b.prefix}" duplicates "${a.relDir}". Choose a unique prefix so names cannot collide.`,
        });
      } else if (b.prefix.startsWith(`${a.prefix}-`) || a.prefix.startsWith(`${b.prefix}-`)) {
        diagnostics.push({
          file: `${b.relDir}/manifest.json`,
          message: `Prefix "${b.prefix}" clashes with "${a.prefix}" (${a.relDir}) because one starts with the other followed by "-". Choose non-overlapping prefixes.`,
        });
      }
    }
  }

  for (const work of works) {
    const nativeDir = path.join(work.dir, 'native');
    for (const filePath of collectFiles(work.dir)) {
      const ext = path.extname(filePath).toLowerCase();
      const relFile = path.relative(rootDir, filePath).replace(/\\/g, '/');
      if (!['.css', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.mts', '.cts', '.vue', '.html', '.swift', '.kt'].includes(ext)) {
        continue;
      }

      checkedCount += 1;
      const raw = fs.readFileSync(filePath, 'utf8');

      if (ext === '.css') {
        verifyCssContent(work, works, filePath, raw, relFile, diagnostics);
      } else if (ext === '.vue') {
        verifyVueFile(work, works, filePath, raw, relFile, diagnostics);
      } else if (ext === '.html') {
        verifyHtmlMarkup(raw, relFile, diagnostics);
      } else if (ext === '.swift' || ext === '.kt') {
        verifyNativeFile(work, works, raw, relFile, filePath.startsWith(nativeDir + path.sep), diagnostics);
      } else {
        const isTsSource = ext === '.ts' || ext === '.tsx';
        verifyTsContent(work, works, filePath, raw, relFile, ext, diagnostics, {
          checkImports: isTsSource,
          checkAngular: ext === '.ts',
        });
      }
    }
  }

  return {
    name: 'verify-works',
    passed: diagnostics.length === 0,
    checkedCount,
    diagnostics,
  };
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const res = runVerifyWorks(process.cwd());
  if (!res.passed) {
    console.error(`[FAIL] ${res.name}: ${res.diagnostics.length} issue(s) (${res.checkedCount} checked)`);
    for (const d of res.diagnostics) {
      const loc = d.line ? `${d.file}:${d.line}` : d.file;
      console.error(`  - ${loc}: ${d.message}`);
    }
    process.exit(1);
  }
  console.log(`[PASS] ${res.name}: verified ${res.checkedCount} work item(s).`);
}
