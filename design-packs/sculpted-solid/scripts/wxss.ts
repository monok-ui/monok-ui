import postcss, { type AtRule, type Container } from 'postcss';

/** Browser-only conditions. Mini-programs have no pointer hover, forced colors or contrast setting. */
const DROPPED_MEDIA = /forced-colors|prefers-contrast|hover\s*:|prefers-reduced-transparency/;
/** Parts of a selector that mini-program components cannot match. */
const UNSUPPORTED = /[[\]*]|:has\(|:hover|:focus|:is\(|:where\(|:dir\(|::-(?:webkit|moz)-|::placeholder|(?:^|[\s>+~])[a-z]/i;

const word = (value: string) => value.replace(/[^\w-]/g, '-');

/** Turns one selector into classes, or returns `null` when a mini-program has no equivalent. */
function toClasses(selector: string, design: string): string | null {
  const converted = selector
    .replace(new RegExp(`\\[data-mk-design="${design}"\\]\\s+`, 'g'), '')
    .replace(/\[data-scope="([\w-]+)"\]\[data-part="([\w-]+)"\]/g, `.mk-${design}-$1__$2`)
    .replace(/\[data-part="([\w-]+)"\]/g, `.mk-${design}-part__$1`)
    .replace(/:not\(\[(?:aria-)?disabled(?:="true")?\]\)/g, ':not(.mk-disabled)')
    .replace(/\[(?:aria-)?disabled(?:="true")?\]/g, '.mk-disabled')
    .replace(/\[hidden\]/g, '.mk-hidden')
    .replace(/\[data-([\w-]+)="true"\]/g, '.mk-$1')
    .replace(/\[data-([\w-]+)="([^"]+)"\]/g, (_, name: string, value: string) => `.mk-${name}-${word(value)}`)
    .replace(/\[data-([\w-]+)\]/g, '.mk-$1')
    .replace(/:disabled/g, '.mk-disabled')
    .replace(/:enabled/g, ':not(.mk-disabled)')
    // A list inside `:not()` is as new as `:is()`.
    .replace(/:not\(([^()]*,[^()]*)\)/g, (_, list: string) =>
      [...new Set(list.split(',').map((it) => `:not(${it.trim()})`))].join('')
    )
    .trim();
  return UNSUPPORTED.test(converted) ? null : converted;
}

/** `a:is(b, c)` as `ab, ac`, because mini-programs cannot be relied on to know `:is()`. */
function expandIs(css: string): string {
  // An option may hold one more pair of brackets, as in `:is(a:not(b), c)`.
  const rule = /([^{}();,]*):is\(((?:[^()]|\([^()]*\))*)\)([^{}(),]*(?:\([^()]*\)[^{}(),]*)*)(?=[,{])/;
  let out = css;
  for (let match = rule.exec(out); match; match = rule.exec(out)) {
    const [all, before, options, after] = match as unknown as [string, string, string, string];
    out = out.replace(all, () => options.split(/,(?![^()]*\))/).map((it) => `${before}${it.trim()}${after}`).join(','));
  }
  return out;
}

/**
 * Mini-program stylesheet. Rules are flattened out of cascade layers and matched by class,
 * because components there are isolated and cannot be reached through ancestors or attributes.
 */
export function toWxss(css: string, design = 'solid'): string {
  // Comments go first, because a comma in one would cut the selector that `expandIs` copies.
  const sheet = postcss.parse(expandIs(css.replace(/\s*\/\*[\s\S]*?\*\//g, '')));
  sheet.walkAtRules('media', (rule) => {
    if (DROPPED_MEDIA.test(rule.params)) rule.remove();
  });
  // The rule that draws what `anchor()` places needs `:has()`, so its counterpart has to go too.
  sheet.walkAtRules('supports', (rule) => {
    if (rule.params.includes('anchor')) rule.remove();
  });
  sheet.walkAtRules('layer', (rule: AtRule) => {
    if (rule.nodes) rule.replaceWith(rule.nodes);
    else rule.remove();
  });
  sheet.walkRules((rule) => {
    if (rule.parent?.type === 'atrule' && (rule.parent as AtRule).name.endsWith('keyframes')) return;
    const selectors = [...new Set(rule.selectors.map((selector) => toClasses(selector, design)).filter((s): s is string => s !== null))];
    if (selectors.length === 0) rule.remove();
    else rule.selectors = selectors;
  });
  sheet.walkDecls((decl) => {
    if (decl.value.includes('color-mix(')) decl.remove();
  });
  const prune = (container: Container) => {
    container.each((node) => {
      if ('nodes' in node && node.nodes) {
        prune(node as Container);
        if (node.nodes.length === 0) node.remove();
      }
    });
  };
  prune(sheet);
  return sheet.toString().trim();
}
