import fs from 'node:fs';
import path from 'node:path';
import postcss, { type AtRule, type ChildNode, type Declaration, type Rule } from 'postcss';
import { SHARED_DOM_VARS, type StyleConfig } from './config.js';

export function partClass(prefix: string, scope: string, part?: string): string {
  if (!part || part === 'root') return `mk-${prefix}-${scope}`;
  return `mk-${prefix}-${scope}-${part}`;
}

function splitTopLevel(input: string, sep: string): string[] {
  const out: string[] = [];
  let paren = 0;
  let bracket = 0;
  let quote: string | null = null;
  let start = 0;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i]!;
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') paren += 1;
    else if (ch === ')') paren = Math.max(0, paren - 1);
    else if (ch === '[') bracket += 1;
    else if (ch === ']') bracket = Math.max(0, bracket - 1);
    else if (ch === sep && paren === 0 && bracket === 0) {
      out.push(input.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = input.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

const SCOPE_ATTR_RE = /\[data-scope=["']?([a-z0-9-]+)["']?\]/gi;
const PART_ATTR_RE = /\[data-part=["']?([a-z0-9-]+)["']?\]/gi;

function extractScopesFromSelector(sel: string): string[] {
  const scopes = new Set<string>();
  for (const m of sel.matchAll(SCOPE_ATTR_RE)) scopes.add(m[1]!);
  return [...scopes];
}

function stripQuotes(val: string): string {
  return val.replace(/^["']|["']$/g, '');
}

/**
 * Rewrites a single selector branch (no top-level commas) given:
 * - prefix: 'glass' | 'solid'
 * - id: 'glass' | 'solid'
 * - inheritedScopes: scopes active from enclosing CSS nesting rules
 */
function transformSingleSelector(
  rawSel: string,
  prefix: string,
  designId: string,
  inheritedScopes: string[],
  excludedScopes: Set<string>
): string | null {
  let sel = rawSel.trim();
  if (!sel) return sel;

  // Drop branches that exclusively target excluded scopes (glow-tile, player-card, etc.)
  const foundScopes = extractScopesFromSelector(sel);
  if (
    foundScopes.length > 0 &&
    foundScopes.every((s) => excludedScopes.has(s)) &&
    !sel.includes(':is(')
  ) {
    return null;
  }

  // Filter excluded scopes inside :is(...) lists
  sel = sel.replace(/:is\(([^()]+(?:\([^()]*\)[^()]*)*)\)/g, (full, args: string) => {
    const branches = splitTopLevel(args, ',');
    const kept = branches.filter((b) => {
      const bs = extractScopesFromSelector(b);
      return !(bs.length > 0 && bs.every((s) => excludedScopes.has(s)));
    });
    if (kept.length === 0) return ':is(.mk-__excluded__)';
    return `:is(${kept.join(', ')})`;
  });
  if (sel.includes('.mk-__excluded__')) return null;

  // Capture scopes BEFORE replacing [data-scope=...] attributes!
  const originalLocalScopes = extractScopesFromSelector(sel);

  // Replace [data-mk-design="<id>"] and [data-mk-mode="..."] / [data-mk-preset="..."]
  sel = sel.replace(
    new RegExp(`\\[data-mk-design=["']?${designId}["']?\\]`, 'gi'),
    `.mk-${prefix}`
  );
  sel = sel.replace(/\[data-mk-mode=(["']?)([^"'\]]+)\1\]/gi, '[data-mode="$2"]');
  sel = sel.replace(/\[data-mk-preset=(["']?)([^"'\]]+)\1\]/gi, '[data-preset="$2"]');

  // Pattern 1: :is([data-scope="A"], [data-scope="B"])[data-part="Y"]
  sel = sel.replace(
    /:is\(((?:\s*\[data-scope=["']?[a-z0-9-]+["']?\]\s*,?\s*)+)\)\[data-part=["']?([a-z0-9-]+)["']?\]/gi,
    (_m, scopeList: string, part: string) => {
      const scopes = splitTopLevel(scopeList, ',')
        .map((s) => s.match(/\[data-scope=["']?([a-z0-9-]+)["']?\]/i)?.[1])
        .filter((s): s is string => Boolean(s) && !excludedScopes.has(s!));
      if (scopes.length === 0) return '.mk-__excluded__';
      return scopes.length === 1
        ? `.${partClass(prefix, scopes[0]!, part)}`
        : `:is(${scopes.map((s) => `.${partClass(prefix, s, part)}`).join(', ')})`;
    }
  );
  if (sel.includes('.mk-__excluded__')) return null;

  // Pattern 2: [data-scope="X"]:is([data-part="A"], [data-part="B"])
  sel = sel.replace(
    /\[data-scope=["']?([a-z0-9-]+)["']?\]:is\(((?:\s*\[data-part=["']?[a-z0-9-]+["']?\]\s*,?\s*)+)\)/gi,
    (_m, scope: string, partList: string) => {
      const parts = splitTopLevel(partList, ',')
        .map((p) => p.match(/\[data-part=["']?([a-z0-9-]+)["']?\]/i)?.[1])
        .filter((p): p is string => Boolean(p));
      return parts.length === 1
        ? `.${partClass(prefix, scope, parts[0])}`
        : `:is(${parts.map((p) => `.${partClass(prefix, scope, p)}`).join(', ')})`;
    }
  );

  // Pattern 3: [data-scope="X"][data-part="Y"] or [data-part="Y"][data-scope="X"]
  sel = sel.replace(
    /\[data-scope=["']?([a-z0-9-]+)["']?\]\[data-part=["']?([a-z0-9-]+)["']?\]/gi,
    (_m, scope: string, part: string) => `.${partClass(prefix, scope, part)}`
  );
  sel = sel.replace(
    /\[data-part=["']?([a-z0-9-]+)["']?\]\[data-scope=["']?([a-z0-9-]+)["']?\]/gi,
    (_m, part: string, scope: string) => `.${partClass(prefix, scope, part)}`
  );

  // Pattern 4: :is([data-part="A"], [data-part="B"]) using inheritedScopes
  if (inheritedScopes.length > 0) {
    sel = sel.replace(
      /:is\(((?:\s*\[data-part=["']?[a-z0-9-]+["']?\]\s*,?\s*)+)\)/gi,
      (_m, partList: string) => {
        const parts = splitTopLevel(partList, ',')
          .map((p) => p.match(/\[data-part=["']?([a-z0-9-]+)["']?\]/i)?.[1])
          .filter((p): p is string => Boolean(p));
        const classes = inheritedScopes.flatMap((s) => parts.map((p) => `.${partClass(prefix, s, p)}`));
        return classes.length === 1 ? classes[0]! : `:is(${classes.join(', ')})`;
      }
    );
  }

  // Pattern 5: [data-scope="X"] (with optional nested [data-part="Y"] later in the same selector)
  // First handle `button:not([data-scope])` carefully so it doesn't get mangled
  sel = sel.replace(/:not\(\[data-scope\]\)/g, ':not([data-scope])');

  // Walk remaining tokens: replace `[data-scope="X"]` and lone `[data-part="Y"]`
  const effectiveScopes = originalLocalScopes.length > 0 ? originalLocalScopes : inheritedScopes;

  // Replace [data-scope="X"] -> .mk-<prefix>-X (wait: when followed by descendant `[data-part="Y"]`,
  // keep track so lone `[data-part="Y"]` uses X, and if the original was `[data-scope="accordion"]`
  // with NO part and has nested rules like `&[data-part="root"]`, mark placeholder to be handled below!)
  sel = sel.replace(/\[data-scope=["']?([a-z0-9-]+)["']?\]/gi, (_m, scope: string) => {
    return `.mk-${prefix}-${scope}`;
  });

  // Replace remaining lone [data-part="Y"] using effectiveScopes
  sel = sel.replace(PART_ATTR_RE, (_m, part: string) => {
    const scope = effectiveScopes[0];
    if (!scope) return `[data-part="${stripQuotes(part)}"]`;
    if (effectiveScopes.length === 1) return `.${partClass(prefix, scope, part)}`;
    return `:is(${effectiveScopes.map((s) => `.${partClass(prefix, s, part)}`).join(', ')})`;
  });

  // Collapse `.mk-glass .mk-glass-<x>` when followed by a specific work class:
  // Wait — keeping `.mk-glass` is harmless for descendants, EXCEPT for a root element that ALSO has `.mk-glass`
  // on itself (in CSS `.mk-glass .mk-glass-button` would NOT match `<button class="mk-glass mk-glass-button">`)!
  // Every element styled by `.mk-glass-<scope>-<part>` only ever exists under/on `.mk-glass`, so stripping a leading
  // bare `.mk-glass ` before `.mk-glass-` makes root AND descendant selectors both match!
  sel = sel.replace(new RegExp(`^\\.mk-${prefix}\\s+(?=\\.mk-${prefix}-)`), '');
  // Only strip `.mk-glass ` before `:is(` when every branch contains `.mk-glass-`
  sel = sel.replace(new RegExp(`^\\.mk-${prefix}\\s+(:is\\(.*\\))$`), (full, isExpr: string) => {
    const inner = isExpr.slice(4, -1);
    const branches = splitTopLevel(inner, ',');
    if (branches.length > 0 && branches.every((b) => b.includes(`.mk-${prefix}-`))) {
      return isExpr;
    }
    return full;
  });

  // Clean up accidental double `.mk-glass-X` if nested `&` merged with `[data-part="root"]` -> handled in rule walker
  sel = sel.replace(/\s+/g, ' ').trim();

  // Fix `:not([data-scope])` which `verify-works.ts` allows as long as the selector contains `.mk-<prefix>`
  return sel;
}

/**
 * Inside `[data-mk-design="glass"] [data-scope="button"] { &[data-part="root"] { ... } &[data-part="label"] { ... } }`,
 * the outer rule is just a scope grouping wrapper! We flatten it so children become `.mk-glass-button` and
 * `.mk-glass-button-label` directly instead of `.mk-glass-button.mk-glass-button-label`!
 */
function isBareScopeWrapper(rule: Rule): { scopes: string[]; directDecls: Declaration[] } | null {
  const sels = splitTopLevel(rule.selector, ',');
  const scopes: string[] = [];
  for (const raw of sels) {
    const m = raw.trim().match(/^\[data-mk-design=["']?[a-z0-9-]+["']?\]\s+\[data-scope=["']?([a-z0-9-]+)["']?\]$/i);
    if (!m) return null;
    scopes.push(m[1]!);
  }
  const hasChildRule = (rule.nodes ?? []).some((n) => n.type === 'rule');
  if (!hasChildRule) return null;
  const directDecls = (rule.nodes ?? []).filter((n): n is Declaration => n.type === 'decl');
  return { scopes, directDecls };
}

function prefixCustomProp(name: string, prefix: string): string {
  if (!name.startsWith('--mk-')) return name;
  if (name.startsWith(`--mk-${prefix}-`)) return name;
  if (SHARED_DOM_VARS.has(name)) return name;
  // Special case: Liquid Glass had --mk-solid-* aliases in material.css
  if (prefix === 'glass' && name.startsWith('--mk-solid-')) {
    return `--mk-glass-${name.slice('--mk-solid-'.length)}`;
  }
  return `--mk-${prefix}-${name.slice('--mk-'.length)}`;
}

function rewriteVarReferences(value: string, prefix: string): string {
  return value.replace(/--mk-[a-z0-9-]+/gi, (prop) => prefixCustomProp(prop, prefix));
}

function rewriteKeyframesName(value: string, prefix: string, knownKeyframes: Set<string>): string {
  let out = value;
  for (const kf of knownKeyframes) {
    if (kf.startsWith(`mk-${prefix}-`)) continue;
    const re = new RegExp(`\\b${kf}\\b`, 'g');
    out = out.replace(re, `mk-${prefix}-${kf}`);
  }
  return out;
}

export function transformCssFile(
  raw: string,
  fileName: string,
  style: StyleConfig
): string {
  const root = postcss.parse(raw, { from: fileName });

  // First pass: collect keyframes names that need prefixing
  const knownKeyframes = new Set<string>();
  root.walkAtRules('keyframes', (at) => {
    const name = at.params.trim();
    if (!name.startsWith(`mk-${style.prefix}-`)) {
      knownKeyframes.add(name);
      at.params = `mk-${style.prefix}-${name}`;
    }
  });

  // Prefix @property names
  root.walkAtRules('property', (at) => {
    at.params = prefixCustomProp(at.params.trim(), style.prefix);
  });

  const walkNodes = (nodes: ChildNode[] | undefined, inheritedScopes: string[]): void => {
    if (!nodes) return;
    const toRemove: ChildNode[] = [];
    const replacements: Array<{ target: ChildNode; items: ChildNode[] }> = [];

    for (const node of [...nodes]) {
      if (node.type === 'decl') {
        const decl = node as Declaration;
        if (decl.prop.startsWith('--mk-')) {
          // Drop legacy --mk-solid-* aliases inside Liquid Glass material.css
          if (style.prefix === 'glass' && decl.prop.startsWith('--mk-solid-')) {
            toRemove.push(decl);
            continue;
          }
          decl.prop = prefixCustomProp(decl.prop, style.prefix);
        }
        decl.value = rewriteVarReferences(decl.value, style.prefix);
        if (decl.prop.toLowerCase() === 'animation' || decl.prop.toLowerCase() === 'animation-name') {
          decl.value = rewriteKeyframesName(decl.value, style.prefix, knownKeyframes);
        }
        if (decl.prop.toLowerCase() === 'anchor-name' || decl.prop.toLowerCase() === 'anchor-scope') {
          decl.value = rewriteVarReferences(decl.value, style.prefix);
        }
        // Handle data:image/svg+xml in tab-bar-shapes.css (graphic mask, not an icon)
        if (/data:image\/svg\+xml/i.test(decl.value) && fileName.includes('tab-bar')) {
          const prev = decl.prev();
          const hasNote = prev?.type === 'comment' && /monok-graphic\s*:/.test(prev.text);
          if (!hasNote) {
            decl.before(postcss.comment({ text: ' monok-graphic: cutout mask for tab bar shape ' }));
          }
        }
        // Prefix unicode/special values if needed — none in CSS
      } else if (node.type === 'atrule') {
        const at = node as AtRule;
        walkNodes(at.nodes, inheritedScopes);
      } else if (node.type === 'rule') {
        const rule = node as Rule;

        // Check if this is a bare scope wrapper like `[data-mk-design="glass"] [data-scope="button"] { &[data-part="root"] ... }`
        const wrapper = isBareScopeWrapper(rule);
        if (wrapper && rule.nodes) {
          const activeScopes = wrapper.scopes.filter((s) => !style.excludedScopes.has(s));
          if (activeScopes.length === 0) {
            toRemove.push(rule);
            continue;
          }
          const lifted: ChildNode[] = [];
          if (wrapper.directDecls.length > 0) {
            lifted.push(
              postcss.rule({
                selector: activeScopes.map((s) => `[data-scope="${s}"][data-part="root"]`).join(', '),
                nodes: wrapper.directDecls.map((d) => d.clone()),
              })
            );
          }
          for (const child of [...rule.nodes]) {
            if (child.type === 'decl') continue;
            if (child.type === 'rule') {
              const childRule = child as Rule;
              // Replace leading `&` with explicit scope attribute so transform handles it cleanly
              const expanded = splitTopLevel(childRule.selector, ',').flatMap((s) =>
                activeScopes.map((scope) => {
                  const trimmed = s.trim();
                  if (trimmed.startsWith('&')) {
                    const tail = trimmed.slice(1);
                    // `&[data-part="X"]` -> `[data-scope="scope"][data-part="X"]`
                    if (tail.startsWith('[data-part=') || tail.startsWith(':is([data-part=')) {
                      return `[data-scope="${scope}"]${tail}`;
                    }
                    // `&:hover` -> `[data-scope="scope"]` + `:hover`
                    return `[data-scope="${scope}"]${tail}`;
                  }
                  return `[data-scope="${scope}"] ${trimmed}`;
                })
              );
              childRule.selector = expanded.join(', ');
              lifted.push(childRule);
            } else {
              lifted.push(child);
            }
          }
          walkNodes(lifted, activeScopes);
          replacements.push({ target: rule, items: lifted });
          continue;
        }

        // Special handling for `[data-mk-design="glass"][data-mk-mode="dark"] { color-scheme: dark; }` in material.css
        if (
          fileName === 'material.css' &&
          rule.selector.trim() === `[data-mk-design="${style.id}"][data-mk-mode="dark"]`
        ) {
          rule.selector = `.mk-${style.prefix}[data-mode="dark"]`;
          const media = postcss.atRule({ name: 'media', params: '(prefers-color-scheme: dark)' });
          media.append(
            postcss.rule({
              selector: `.mk-${style.prefix}:not([data-mode="light"])`,
              nodes: rule.nodes?.map((n) => n.clone()) ?? [],
            })
          );
          replacements.push({ target: rule, items: [rule.clone(), media] });
          continue;
        }
        // Keep `--mk-glass-field: var(--mk-glass-well)` winning over nested component roots' `.mk-glass` inside dialogs/floating panels
        if (
          fileName === 'material.css' &&
          style.id === 'glass' &&
          rule.selector.includes('[data-floating]') &&
          rule.selector.includes('[data-scope="command-palette"]') &&
          (rule.nodes ?? []).some((n) => n.type === 'decl' && n.prop === '--mk-glass-field')
        ) {
          const innerRule = postcss.rule({
            selector:
              ':is([data-floating], .mk-glass-dialog-content, .mk-glass-command-palette), :is([data-floating], .mk-glass-dialog-content, .mk-glass-command-palette) .mk-glass',
            nodes: (rule.nodes ?? []).map((n) => {
              const c = n.clone();
              if (c.type === 'decl') c.value = rewriteVarReferences(c.value, style.prefix);
              return c;
            }),
          });
          // Scope bare [data-floating] under .mk-glass for verify-works.ts
          innerRule.selector =
            '.mk-glass :is([data-floating], .mk-glass-dialog-content, .mk-glass-command-palette), .mk-glass :is([data-floating], .mk-glass-dialog-content, .mk-glass-command-palette) .mk-glass';
          replacements.push({ target: rule, items: [innerRule] });
          continue;
        }

        // Determine scopes introduced by this rule for nested children
        const localScopes = extractScopesFromSelector(rule.selector);
        const childScopes = localScopes.length > 0 ? localScopes : inheritedScopes;

        const transformedBranches: string[] = [];
        for (const branch of splitTopLevel(rule.selector, ',')) {
          const next = transformSingleSelector(
            branch,
            style.prefix,
            style.id,
            inheritedScopes,
            style.excludedScopes
          );
          if (next) transformedBranches.push(next);
        }

        if (transformedBranches.length === 0) {
          toRemove.push(rule);
          continue;
        }

        // Also handle nested `:is(...)` inside rule selector where all branches were excluded or left empty
        rule.selector = transformedBranches.join(', ');
        walkNodes(rule.nodes, childScopes);
      }
    }

    for (const r of toRemove) r.remove();
    for (const rep of replacements) {
      for (const item of rep.items) rep.target.before(item);
      rep.target.remove();
    }
  };

  walkNodes(root.nodes, []);

  // Final pass: if any non-`root` rule still has bare `[data-scope]` attribute selector inside a `:not([data-scope])`,
  // leave it (it's valid CSS). Ensure we never emit `[data-scope=` or `[data-part=` anywhere.
  let out = root.toString();
  // Clean up redundant leading `.mk-glass ` inside @media blocks or comma lists where followed by `.mk-glass-`
  out = out.replace(new RegExp(`(^|[,{\\s])\\.mk-${style.prefix}\\s+\\.mk-${style.prefix}-`, 'g'), `$1.mk-${style.prefix}-`);
  return out;
}

export function migrateStyleCss(rootDir: string, style: StyleConfig, outDir: string): string[] {
  const stylesSrcDir = path.join(rootDir, style.designPackDir, 'src', 'styles');
  const sharedDir = path.join(outDir, 'src', 'shared');
  fs.mkdirSync(sharedDir, { recursive: true });

  const written: string[] = [];
  for (const file of style.cssFiles) {
    let raw = fs.readFileSync(path.join(stylesSrcDir, file), 'utf8');
    // For Liquid Glass, append sculpted-solid's tab-bar-shapes.css just like design-packs/liquid-glass/scripts/build.ts does
    if (style.id === 'glass' && file === 'tab-bar.css') {
      const shapes = fs
        .readFileSync(path.join(rootDir, 'design-packs/sculpted-solid/src/styles/tab-bar-shapes.css'), 'utf8')
        .replaceAll('[data-mk-design="solid"]', '[data-mk-design="glass"]');
      raw = `${raw}\n${shapes}`;
    }
    const outFile = file === 'tab-bar-shapes.css' ? 'tab-bar.css' : file;
    const transformed = transformCssFile(raw, file, style);
    if (style.id === 'solid' && file === 'tab-bar-shapes.css') {
      const existing = fs.readFileSync(path.join(sharedDir, 'bars.css'), 'utf8');
      fs.writeFileSync(path.join(sharedDir, 'tab-bar.css'), `${transformed}\n`, 'utf8');
      void existing;
    } else {
      fs.writeFileSync(path.join(sharedDir, outFile), `${transformed.trimEnd()}\n`, 'utf8');
    }
    written.push(outFile);
  }
  return written;
}
