import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';
import { toWxss } from '../../sculpted-solid/scripts/wxss.js';
import { type Lens, lensFilter } from './lens.js';

/** Builds the stylesheets and tokens. Sources: `tokens.json` and `src/styles`. */

interface MotionToken {
  cssEasing: string;
  durationMs: number;
}
interface ModeTokens {
  colors: Record<string, string>;
  radii: Record<string, number>;
  spacing: Record<string, number>;
  typography: { fontSans: string; sizes: Record<string, number> };
  effects: Record<string, string>;
  motion: Record<string, MotionToken>;
}
interface Pack {
  designId: string;
  name: string;
  defaultPreset: string;
  presets: Record<string, Record<string, ModeTokens>>;
  /** Response in seconds and damping ratio. */
  springs: Record<string, [response: number, damping: number]>;
  lenses: Record<string, Lens>;
}

const pkgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(pkgDir, 'dist');
const stylesDir = path.join(pkgDir, 'src/styles');
const pack = JSON.parse(fs.readFileSync(path.join(pkgDir, 'tokens.json'), 'utf8')) as Pack;
const prefix = `--mk-${pack.designId}`;
const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** Where a spring from 0 to 1 is after `t` seconds. */
function springAt(t: number, response: number, damping: number): number {
  const w = (2 * Math.PI) / response;
  const fall = Math.exp(-damping * w * t);
  if (damping >= 1) return 1 - fall * (1 + w * t);
  const wd = w * Math.sqrt(1 - damping * damping);
  return 1 - fall * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
}

/** A spring as a CSS easing, and the time it takes to come to rest. */
function springVars(name: string, [response, damping]: [number, number], curve = true): string[] {
  let end = 0;
  for (let t = 0; t < 3; t += 0.005) if (Math.abs(1 - springAt(t, response, damping)) > 0.005) end = t;
  const steps = 32;
  const points = Array.from({ length: steps + 1 }, (_, i) =>
    i === steps ? '1' : String(Number(springAt((end * i) / steps, response, damping).toFixed(4)))
  );
  return [
    curve
      ? `${prefix}-spring-${name}: linear(${points.join(', ')});`
      : `${prefix}-spring-${name}: cubic-bezier(0.22, 1, 0.36, 1);`,
    `${prefix}-spring-${name}-dur: ${Math.round(end * 1000)}ms;`,
  ];
}

function modeVars(tokens: ModeTokens): string[] {
  const vars = (group: string, values: Record<string, string | number>, unit = '') =>
    Object.entries(values).map(([key, value]) => `${prefix}-${group}${kebab(key)}: ${value}${unit};`);
  return [
    ...vars('', tokens.colors),
    ...vars('radius-', tokens.radii, 'px'),
    ...vars('space-', tokens.spacing, 'px'),
    `${prefix}-font-sans: ${tokens.typography.fontSans};`,
    ...vars('text-', tokens.typography.sizes, 'px'),
    ...vars('', tokens.effects),
    ...Object.entries(tokens.motion).flatMap(([name, motion]) => [
      `${prefix}-ease-${kebab(name)}: ${motion.cssEasing};`,
      `${prefix}-dur-${kebab(name)}: ${motion.durationMs}ms;`,
    ]),
  ];
}

function tokensCss(): string {
  const scope = `[data-mk-design="${pack.designId}"]`;
  const rule = (selectors: string[], lines: string[]) =>
    `  ${selectors.join(',\n  ')} {\n${lines.map((line) => `    ${line}`).join('\n')}\n  }`;
  const springs = (curve: boolean) =>
    Object.entries(pack.springs).flatMap(([name, spring]) => springVars(kebab(name), spring, curve));
  // A browser without `linear()` would drop every transition that uses such a variable.
  const rules = [
    rule([scope], springs(false)),
    `  @supports (transition-timing-function: linear(0, 1)) {\n${rule([scope], springs(true))}\n  }`,
  ];
  for (const [preset, modes] of Object.entries(pack.presets)) {
    for (const [mode, tokens] of Object.entries(modes)) {
      const selectors = [`${scope}[data-mk-preset="${preset}"][data-mk-mode="${mode}"]`];
      if (mode === 'light') selectors.push(`${scope}[data-mk-preset="${preset}"]`);
      if (preset === pack.defaultPreset) {
        selectors.push(`${scope}[data-mk-mode="${mode}"]`);
        if (mode === 'light') selectors.push(scope);
      }
      rules.push(rule(selectors.reverse(), modeVars(tokens)));
    }
  }
  // Other browsers drop the whole `backdrop-filter` when it has a `url()`. `-webkit-app-region` tells
  // Chromium apart, because they all claim to support such a filter.
  const lenses = Object.entries(pack.lenses).map(
    ([name, lens]) => `${prefix}-lens-${kebab(name)}: ${lensFilter(lens)};`
  );
  rules.push(`  @supports (-webkit-app-region: none) {\n${rule([scope], lenses)}\n  }`);
  return `@layer monok.tokens {\n${rules.join('\n')}\n}\n`;
}

const listCss = (dir: string) =>
  fs.readdirSync(dir).filter((file) => file.endsWith('.css')).sort();

/** `:dir(rtl)` came to Chrome in version 120. `[dir]` on the element or around it says the same. */
function withoutDir(css: string): string {
  return css.replace(/([^{}]*:dir\(rtl\)[^{}]*)\{/g, (_, selectors: string) => {
    const [, space = '', list = ''] = /^(\s*)([\s\S]*?)\s*$/.exec(selectors) ?? [];
    const each = list.split(/,(?![^()]*\))/).map((it) => it.trim());
    return `${space}${each
      .flatMap((it) => {
        if (!it.includes(':dir(rtl)')) return [it];
        const plain = it.replaceAll(':dir(rtl)', '');
        return [`[dir=rtl] ${plain}`, plain.replace('[data-mk-design=glass]', '[data-mk-design=glass][dir=rtl]'), plain.replace('[data-mk-design=glass] ', '[data-mk-design=glass] [dir=rtl] ')];
      })
      .join(`,${space.includes('\n') ? space.slice(space.lastIndexOf('\n')) : ' '}`)} {`;
  });
}

/** The sources are nested. What is shipped is flat, for browsers that cannot nest. */
async function readStyle(file: string): Promise<string> {
  const source = fs.readFileSync(path.join(stylesDir, file), 'utf8');
  const { code, warnings } = await transform(source, {
    loader: 'css',
    target: ['chrome111', 'safari16.4', 'firefox113'],
  });
  if (warnings.length > 0) throw new Error(`${file}: ${warnings.map((it) => it.text).join('; ')}`);
  return withoutDir(code);
}

fs.mkdirSync(distDir, { recursive: true });
const written = new Set<string>();
const write = (file: string, text: string) => {
  written.add(file);
  fs.writeFileSync(path.join(distDir, file), text, 'utf8');
};

const order = '@layer monok.tokens, monok.components;';
const tokens = tokensCss();
write('tokens.web.css', tokens);
write('tokens.native.json', `${JSON.stringify(pack, null, 2)}\n`);

/** React Native has no CSS variables, and its components use a few names of their own. */
function nativeTokens(tokens: ModeTokens) {
  const { colors, effects, radii, spacing, typography } = tokens;
  const spring = ([response, damping]: [number, number]) => {
    const speed = (2 * Math.PI) / response;
    return { rn: { stiffness: Math.round(speed ** 2), damping: Number((2 * damping * speed).toFixed(1)), mass: 1 } };
  };
  const { press, glide, open, sheet, lift } = pack.springs;
  return {
    colors: {
      ...colors,
      surface: colors.content,
      hover: colors.well,
      controlBorder: colors.controlEdge,
      border: colors.hairline,
      danger: colors.dangerText,
      amber: colors.warningAccent,
    },
    radii,
    spacing,
    typography,
    elevations: {},
    shadows: { glass: effects.shadowGlass, panel: effects.shadowPanel, knob: effects.shadowKnob },
    motion: {
      press: spring(press!),
      thumb: spring(lift!),
      open: spring(open!),
      sheet: spring(sheet!),
      bouncy: spring(glide!),
    },
  };
}
const native = Object.fromEntries(
  Object.entries(pack.presets).map(([preset, modes]) => [
    preset,
    Object.fromEntries(Object.entries(modes).map(([mode, tokens]) => [mode, nativeTokens(tokens)])),
  ])
);
fs.writeFileSync(
  path.join(pkgDir, 'src/generated-tokens.ts'),
  `/* Generated from tokens.json by scripts/build.ts. */\nexport const nativeTokens = ${JSON.stringify(native, null, 2)};\n`,
  'utf8'
);

/** The listed components. Shipped together as `core.css`. */
const core: string[] = [];
for (const file of listCss(stylesDir)) {
  const css = await readStyle(file);
  write(file, css);
  core.push(css);
}
/** Styles for components that are not listed yet. */
const more: string[] = [];
for (const file of listCss(path.join(stylesDir, 'more'))) {
  const css = await readStyle(path.join('more', file));
  write(file, css);
  more.push(css);
}
write('core.css', [order, tokens, ...core].join('\n'));
write('index.css', [order, tokens, ...core, ...more].join('\n'));

/** Stylesheets that the uni-app components use. */
const miniProgram = [
  'material',
  'field',
  'button',
  'input',
  'checkbox',
  'switch',
  'select',
  'menu',
  'dialog',
  'tabs',
  'toast',
  'bars',
  'tab-bar',
  'search-field',
  'list',
  'sidebar',
  'chip',
  'swipe-actions',
  'action-sheet',
  'page-control',
  'pull-to-refresh',
  'notification',
  'wheel-picker',
  'message-list',
  'message-bar',
  'reorder-list',
  'color-well',
  'fab',
  'tip',
  'list-index',
  'slider',
  'radio-group',
  'textarea',
  'pin-input',
  'toggle-group',
  'number-input',
  'progress',
  'skeleton',
  'spinner',
  'avatar',
  'alert',
  'badge',
  'card',
  'accordion',
  'stepper',
  'pagination',
];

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

function stripColorMix(css: string): string {
  let out = css
    .replace(/color-mix\(in srgb, currentColor \d+%, transparent\)/g, 'transparent')
    .replace(/color-mix\(in srgb, (var\([\w-]+\)) \d+%, (?:white|transparent|var\([\w-]+\))\)/g, '$1')
    .replace(/color-mix\(in srgb, (var\([\w-]+\)) \d+%, #[0-9a-fA-F]+\)/g, '$1');
  // Remove any remaining declaration containing color-mix().
  out = out.replace(/[^{};]*color-mix\([^;{}]*\)\s*;?/g, '');
  return out;
}

function miniProgramCss(): string {
  const scopeClass = `.mk-design-${pack.designId}`;
  const rules = [`${scopeClass} {`, ...Object.entries(pack.springs).flatMap(([name, spring]) => springVars(kebab(name), spring)), '}'];
  for (const [preset, modes] of Object.entries(pack.presets)) {
    for (const [mode, tokens] of Object.entries(modes)) {
      const first = preset === pack.defaultPreset ? [`${scopeClass}.mk-mode-${mode}`] : [];
      if (first.length > 0 && mode === 'light') first.unshift(scopeClass);
      rules.push(`${[...first, `${scopeClass}--${preset}.mk-mode-${mode}`].join(', ')} {`, ...modeVars(tokens), '}');
    }
  }
  const sources = [
    ...miniProgram.map((name) => fs.readFileSync(path.join(distDir, `${name}.css`), 'utf8')),
    fs.readFileSync(path.join(pkgDir, 'src/mini-program.css'), 'utf8'),
  ];
  const styles = sources.map((source) =>
    toWxss(
      stripColorMix(
        expandIs(source)
          // A page cannot bend what is behind an element.
          .replace(/var\(--mk-glass-lens-control, var\(--mk-glass-lens-button,\)\)|var\(--mk-glass-lens-\w+,\)/g, '')
          .replace(/\[([\w-]+)=([\w-]+)\]/g, '[$1="$2"]')
          .replace(/\[data-mk-design="glass"\]\[data-mk-mode="dark"\](?=\s*[,{])/g, `${scopeClass}.mk-mode-dark`)
          .replace(/\[data-mk-design="glass"\](?=\s*[,{])/g, scopeClass)
          .replace(/\[data-mk-design="glass"\]\s+/g, '')
      ),
      pack.designId
    )
  );
  return ['/* Liquid Glass for mini-programs. Sizes stay in px. */', ...rules, ...styles.filter(Boolean)].join('\n');
}
fs.mkdirSync(path.join(distDir, 'mp'), { recursive: true });
fs.writeFileSync(path.join(distDir, 'mp/core.wxss'), miniProgramCss(), 'utf8');

// The folder itself stays, because a dev server stops watching a folder that is replaced.
for (const file of fs.readdirSync(distDir)) {
  if (file.endsWith('.css') && !written.has(file)) fs.rmSync(path.join(distDir, file));
}

console.log(`[design-liquid-glass] Built tokens, ${core.length} core and ${more.length} other stylesheets.`);
