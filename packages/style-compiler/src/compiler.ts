import { themes, type ColorMode, type ThemePresetName, type ThemeTokens } from '@monok-ui/tokens';
import type { ComponentRecipe, IRStyleBlock, SplitNativeStyle, StyleValue } from './ir.js';
import { allRecipes } from './recipes.js';

const TEXT_PROPS = new Set([
  'color',
  'fontSize',
  'fontWeight',
  'fontFamily',
  'lineHeight',
  'letterSpacing',
  'textAlign',
  'textDecorationLine',
  'textTransform',
]);

const WEB_ONLY_PROPS = new Set([
  'display',
  'cursor',
  'userSelect',
  'transition',
  'boxShadow',
  'background',
  'appearance',
  'whiteSpace',
  'outline',
  'pointerEvents',
]);

const CSS_UNITLESS = new Set(['opacity', 'fontWeight', 'zIndex', 'flex', 'flexGrow', 'flexShrink']);

function toKebab(prop: string): string {
  return prop.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
}

function resolveCssToken(value: StyleValue): string {
  if (typeof value === 'number') return `${value}px`;
  if (value.startsWith('$color.')) return `var(--mk-${toKebab(value.slice(7))})`;
  if (value.startsWith('$radius.')) return `var(--mk-radius-${toKebab(value.slice(8))})`;
  if (value.startsWith('$elevation.')) return `var(--mk-shadow-${toKebab(value.slice(11))})`;
  return value;
}

function resolveRnToken(value: StyleValue, theme: ThemeTokens): unknown {
  if (typeof value !== 'string') return value;
  if (value.startsWith('$color.')) {
    const key = value.slice(7) as keyof ThemeTokens['colors'];
    return theme.colors[key];
  }
  if (value.startsWith('$radius.')) {
    const key = value.slice(8) as keyof ThemeTokens['radii'];
    return theme.radii[key];
  }
  if (value.startsWith('$elevation.')) {
    const key = value.slice(11) as keyof Omit<ThemeTokens['elevations'], 'grooveCss'>;
    return theme.elevations[key]?.rn;
  }
  if (/^-?\d+(\.\d+)?px$/.test(value)) {
    return Number(value.slice(0, -2));
  }
  return value;
}

/**
 * Automatically splits a Style IR block into React Native `containerStyle`
 * and `textStyle`, eliminating RN's `<View>` text-style inheritance errors.
 */
export function splitNativeStyle(block: IRStyleBlock, theme: ThemeTokens): SplitNativeStyle {
  const containerStyle: Record<string, string | number | object> = {};
  const textStyle: Record<string, string | number> = {};

  const merged: Record<string, StyleValue> = {};
  for (const [k, v] of Object.entries(block)) {
    if (k === '$web' || k === '$rn' || v === undefined || typeof v === 'object') continue;
    merged[k] = v;
  }
  if (block.$rn) {
    for (const [k, v] of Object.entries(block.$rn)) {
      merged[k] = v;
    }
  }

  for (const [prop, raw] of Object.entries(merged)) {
    if (WEB_ONLY_PROPS.has(prop)) continue;
    const resolved = resolveRnToken(raw, theme);

    if (prop === 'elevation' && resolved && typeof resolved === 'object') {
      Object.assign(containerStyle, resolved);
      continue;
    }

    if (TEXT_PROPS.has(prop)) {
      if (typeof resolved === 'string' || typeof resolved === 'number') {
        textStyle[prop] = resolved;
      }
      continue;
    }

    if (
      resolved !== undefined &&
      resolved !== null &&
      (typeof resolved === 'string' || typeof resolved === 'number' || typeof resolved === 'object')
    ) {
      containerStyle[prop] = resolved;
    }
  }

  return { containerStyle, textStyle };
}

function irBlockToCssDecls(block: IRStyleBlock): string[] {
  const decls: string[] = [];
  for (const [prop, raw] of Object.entries(block)) {
    if (prop === '$web' || prop === '$rn' || raw === undefined || typeof raw === 'object') continue;
    if (prop === 'elevation') continue;
    if (prop === 'paddingHorizontal') {
      const v = resolveCssToken(raw);
      decls.push(`padding-inline: ${v};`);
      continue;
    }
    if (prop === 'paddingVertical') {
      const v = resolveCssToken(raw);
      decls.push(`padding-block: ${v};`);
      continue;
    }
    if (prop === 'borderWidth') {
      decls.push(`border-width: ${resolveCssToken(raw)}; border-style: solid;`);
      continue;
    }
    const cssProp = toKebab(prop);
    const val = typeof raw === 'number' && CSS_UNITLESS.has(prop) ? String(raw) : resolveCssToken(raw);
    decls.push(`${cssProp}: ${val};`);
  }
  if (block.$web) {
    for (const [prop, raw] of Object.entries(block.$web)) {
      const cssProp = prop.includes('-') ? prop : toKebab(prop);
      decls.push(`${cssProp}: ${raw};`);
    }
  }
  return decls;
}

function themeVarsBlock(selector: string, t: ThemeTokens): string {
  const c = t.colors;
  const lines = [
    `--mk-font-sans: ${t.typography.fontSans};`,
    `--mk-canvas: ${c.canvas};`,
    `--mk-surface: ${c.surface};`,
    `--mk-hover: ${c.hover};`,
    `--mk-well: ${c.well};`,
    `--mk-fg-primary: ${c.fgPrimary};`,
    `--mk-fg-secondary: ${c.fgSecondary};`,
    `--mk-fg-muted: ${c.fgMuted};`,
    `--mk-primary: ${c.primary};`,
    `--mk-primary-top: ${c.primaryTop};`,
    `--mk-primary-bottom: ${c.primaryBottom};`,
    `--mk-primary-fg: ${c.primaryFg};`,
    `--mk-primary-soft: ${c.primarySoft};`,
    `--mk-ink-top: ${c.inkTop};`,
    `--mk-ink-bottom: ${c.inkBottom};`,
    `--mk-ink-fg: ${c.inkFg};`,
    `--mk-success: ${c.success};`,
    `--mk-success-top: ${c.successTop};`,
    `--mk-success-bottom: ${c.successBottom};`,
    `--mk-success-soft: ${c.successSoft};`,
    `--mk-amber: ${c.amber};`,
    `--mk-amber-soft: ${c.amberSoft};`,
    `--mk-violet: ${c.violet};`,
    `--mk-violet-soft: ${c.violetSoft};`,
    `--mk-hairline: ${c.hairline};`,
    `--mk-border: ${c.border};`,
    `--mk-backdrop: ${c.backdrop};`,
    `--mk-radius-card: ${t.radii.card}px;`,
    `--mk-radius-inner: ${t.radii.inner}px;`,
    `--mk-radius-button: ${t.radii.button}px;`,
    `--mk-radius-control: ${t.radii.control}px;`,
    `--mk-radius-pill: ${t.radii.pill}px;`,
    `--mk-shadow-card: ${t.elevations.card.css};`,
    `--mk-shadow-floating: ${t.elevations.floating.css};`,
    `--mk-shadow-primary-btn: ${t.elevations.primaryButton.css};`,
    `--mk-shadow-ink-btn: ${t.elevations.inkButton.css};`,
    `--mk-shadow-thumb: ${t.elevations.thumb.css};`,
    `--mk-shadow-groove: ${t.elevations.grooveCss};`,
    `--mk-ease-snappy: ${t.motion.snappy.cssEasing};`,
    `--mk-ease-bouncy: ${t.motion.bouncy.cssEasing};`,
    `--mk-ease-sheet: ${t.motion.sheet.cssEasing};`,
  ];
  return `  ${selector} {\n    ${lines.join('\n    ')}\n  }`;
}

export function compileWebCss(recipes: ComponentRecipe[] = allRecipes): string {
  const out: string[] = [];
  out.push('/* Generated by @monok-ui/style-compiler — Zero-blur sculpted solid craft */');
  out.push('@layer monok.tokens, monok.components;\n');

  out.push('@layer monok.tokens {');
  out.push(themeVarsBlock(':root, [data-monok-theme="crisp"][data-monok-mode="light"]', themes.crisp.light));
  for (const preset of Object.keys(themes) as ThemePresetName[]) {
    for (const mode of ['light', 'dark'] as ColorMode[]) {
      if (preset === 'crisp' && mode === 'light') continue;
      const sel =
        preset === 'crisp' && mode === 'dark'
          ? '[data-monok-mode="dark"], [data-monok-theme="crisp"][data-monok-mode="dark"]'
          : `[data-monok-theme="${preset}"][data-monok-mode="${mode}"]`;
      out.push(themeVarsBlock(sel, themes[preset][mode]));
    }
  }
  out.push('}\n');

  out.push('@layer monok.components {');
  for (const recipe of recipes) {
    for (const [part, block] of Object.entries(recipe.parts)) {
      const decls = irBlockToCssDecls(block);
      if (decls.length > 0) {
        out.push(`  [data-scope="${recipe.scope}"][data-part="${part}"] {\n    ${decls.join('\n    ')}\n  }`);
      }
    }
    if (recipe.variants) {
      for (const [variantKey, variantValues] of Object.entries(recipe.variants)) {
        for (const [variantVal, partMap] of Object.entries(variantValues)) {
          for (const [part, block] of Object.entries(partMap)) {
            const decls = irBlockToCssDecls(block);
            if (decls.length > 0) {
              out.push(
                `  [data-scope="${recipe.scope}"][data-part="${part}"][data-${toKebab(variantKey)}="${variantVal}"] {\n    ${decls.join('\n    ')}\n  }`
              );
            }
          }
        }
      }
    }
    if (recipe.states) {
      for (const [stateName, partMap] of Object.entries(recipe.states)) {
        for (const [part, block] of Object.entries(partMap)) {
          const decls = irBlockToCssDecls(block);
          if (decls.length > 0) {
            const selector =
              part === 'root'
                ? `[data-scope="${recipe.scope}"][data-part="root"][data-state="${stateName}"], [data-scope="${recipe.scope}"][data-part="root"][data-${stateName}="true"]`
                : `[data-scope="${recipe.scope}"][data-state="${stateName}"] [data-part="${part}"], [data-scope="${recipe.scope}"][data-part="${part}"][data-state="${stateName}"]`;
            out.push(`  ${selector} {\n    ${decls.join('\n    ')}\n  }`);
          }
        }
      }
    }
  }

  // Sculpted micro-interactions shared across React / Vue / Angular / Svelte / Solid
  out.push(`  [data-scope="button"][data-part="root"]:hover:not([data-disabled="true"]) {
    filter: brightness(1.04);
  }
  [data-scope="button"][data-part="root"]:active:not([data-disabled="true"]) {
    transform: scale(0.96);
    filter: brightness(0.96);
  }
  [data-scope="button"][data-part="root"]:focus-visible,
  [data-scope="switch"][data-part="track"]:focus-visible {
    outline: 2px solid var(--mk-primary);
    outline-offset: 2px;
  }
  /* Apple-grade elastic switch thumb elongation while pressed */
  [data-scope="switch"][data-part="track"]:active [data-part="thumb"] {
    width: 29px;
  }
  [data-scope="switch"][data-state="checked"] [data-part="track"]:active [data-part="thumb"],
  [data-scope="switch"][data-part="track"][data-state="checked"]:active [data-part="thumb"] {
    transform: translateX(15px);
    width: 29px;
  }
  [data-scope="dialog"][data-part="backdrop"][data-state="closed"] {
    opacity: 0;
    pointer-events: none;
  }
  [data-scope="dialog"][data-part="backdrop"][data-state="closed"] [data-part="content"] {
    opacity: 0;
    transform: translateY(10px) scale(0.96);
  }
  @media (prefers-reduced-motion: reduce) {
    [data-scope] {
      transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
    }
  }`);
  out.push('}\n');

  return out.join('\n');
}

export interface CompiledRnBundle {
  themes: typeof themes;
  recipes: Record<
    ThemePresetName,
    Record<
      ColorMode,
      Record<
        string,
        {
          parts: Record<string, SplitNativeStyle>;
          variants: Record<string, Record<string, Record<string, SplitNativeStyle>>>;
          states: Record<string, Record<string, SplitNativeStyle>>;
        }
      >
    >
  >;
}

export function compileRnBundle(recipes: ComponentRecipe[] = allRecipes): CompiledRnBundle {
  const compiledRecipes = {} as CompiledRnBundle['recipes'];

  for (const preset of Object.keys(themes) as ThemePresetName[]) {
    compiledRecipes[preset] = {} as CompiledRnBundle['recipes'][ThemePresetName];
    for (const mode of ['light', 'dark'] as ColorMode[]) {
      const theme = themes[preset][mode];
      compiledRecipes[preset][mode] = {};

      for (const recipe of recipes) {
        const parts: Record<string, SplitNativeStyle> = {};
        for (const [partName, block] of Object.entries(recipe.parts)) {
          parts[partName] = splitNativeStyle(block, theme);
        }

        const variants: Record<string, Record<string, Record<string, SplitNativeStyle>>> = {};
        if (recipe.variants) {
          for (const [vKey, vVals] of Object.entries(recipe.variants)) {
            variants[vKey] = {};
            for (const [vName, partMap] of Object.entries(vVals)) {
              variants[vKey][vName] = {};
              for (const [pName, block] of Object.entries(partMap)) {
                variants[vKey][vName][pName] = splitNativeStyle(block, theme);
              }
            }
          }
        }

        const states: Record<string, Record<string, SplitNativeStyle>> = {};
        if (recipe.states) {
          for (const [sName, partMap] of Object.entries(recipe.states)) {
            states[sName] = {};
            for (const [pName, block] of Object.entries(partMap)) {
              states[sName][pName] = splitNativeStyle(block, theme);
            }
          }
        }

        compiledRecipes[preset][mode][recipe.scope] = { parts, variants, states };
      }
    }
  }

  return { themes, recipes: compiledRecipes };
}
