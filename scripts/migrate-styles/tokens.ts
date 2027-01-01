import fs from 'node:fs';
import path from 'node:path';
import { lensFilter, type Lens } from '../../design-packs/liquid-glass/scripts/lens.js';
import type { StyleConfig } from './config.js';

interface GlassMotionToken {
  cssEasing: string;
  durationMs: number;
}
interface GlassModeTokens {
  colors: Record<string, string>;
  radii: Record<string, number>;
  spacing: Record<string, number>;
  typography: { fontSans: string; sizes: Record<string, number> };
  effects: Record<string, string>;
  motion: Record<string, GlassMotionToken>;
}
interface GlassPack {
  designId: string;
  name: string;
  defaultPreset: string;
  presets: Record<string, Record<string, GlassModeTokens>>;
  springs: Record<string, [response: number, damping: number]>;
  lenses: Record<string, Lens>;
}

interface SolidElevation {
  css: string;
  rn: Record<string, unknown>;
}
interface SolidModeTokens {
  colors: Record<string, string>;
  radii: Record<string, number>;
  spacing: Record<string, number>;
  typography: { fontSans: string; sizes: Record<string, number> };
  elevations: Record<string, SolidElevation>;
  motion: Record<string, { cssEasing: string; durationMs: number; rn?: Record<string, unknown> }>;
}
interface SolidPack {
  designId: string;
  name: string;
  defaultPreset: string;
  presets: Record<string, Record<string, SolidModeTokens>>;
}

const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

function springAt(t: number, response: number, damping: number): number {
  const w = (2 * Math.PI) / response;
  const fall = Math.exp(-damping * w * t);
  if (damping >= 1) return 1 - fall * (1 + w * t);
  const wd = w * Math.sqrt(1 - damping * damping);
  return 1 - fall * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
}

function springVars(prefix: string, name: string, [response, damping]: [number, number], curve = true): string[] {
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

function rule(selectors: string[], lines: string[], indent = '  '): string {
  return `${indent}${selectors.join(`,\n${indent}`)} {\n${lines.map((l) => `${indent}  ${l}`).join('\n')}\n${indent}}`;
}

export function generateTokens(rootDir: string, style: StyleConfig): { tokensCss: string; rnTokensTs: string } {
  const varPrefix = `--mk-${style.prefix}`;
  const scope = `.mk-${style.prefix}`;
  const raw = fs.readFileSync(path.join(rootDir, style.designPackDir, 'tokens.json'), 'utf8');

  if (style.id === 'glass') {
    const pack = JSON.parse(raw) as GlassPack;
    const modeVars = (tokens: GlassModeTokens): string[] => {
      const vars = (group: string, values: Record<string, string | number>, unit = '') =>
        Object.entries(values).map(([k, v]) => `${varPrefix}-${group}${kebab(k)}: ${v}${unit};`);
      return [
        ...vars('', tokens.colors),
        ...vars('radius-', tokens.radii, 'px'),
        ...vars('space-', tokens.spacing, 'px'),
        `${varPrefix}-font-sans: ${tokens.typography.fontSans};`,
        ...vars('text-', tokens.typography.sizes, 'px'),
        ...vars('', tokens.effects),
        ...Object.entries(tokens.motion).flatMap(([name, m]) => [
          `${varPrefix}-ease-${kebab(name)}: ${m.cssEasing};`,
          `${varPrefix}-dur-${kebab(name)}: ${m.durationMs}ms;`,
        ]),
      ];
    };

    const springs = (curve: boolean) =>
      Object.entries(pack.springs).flatMap(([name, s]) => springVars(varPrefix, kebab(name), s, curve));

    const rules: string[] = [
      rule([scope], ['color-scheme: light;', ...springs(false)]),
      `  @supports (transition-timing-function: linear(0, 1)) {\n${rule([scope], springs(true), '    ')}\n  }`,
    ];

    const darkMediaRules: string[] = [];
    for (const [preset, modes] of Object.entries(pack.presets)) {
      for (const [mode, tokens] of Object.entries(modes)) {
        const selectors: string[] = [`${scope}[data-preset="${preset}"][data-mode="${mode}"]`];
        if (mode === 'light') selectors.push(`${scope}[data-preset="${preset}"]`);
        if (preset === pack.defaultPreset) {
          selectors.push(`${scope}[data-mode="${mode}"]`);
          if (mode === 'light') selectors.push(scope);
        }
        const extra = mode === 'dark' ? ['color-scheme: dark;'] : [];
        rules.push(rule(selectors.reverse(), [...extra, ...modeVars(tokens)]));
        if (mode === 'dark') {
          const mediaSel =
            preset === pack.defaultPreset
              ? `${scope}:not([data-mode="light"])`
              : `${scope}[data-preset="${preset}"]:not([data-mode="light"])`;
          darkMediaRules.push(rule([mediaSel], ['color-scheme: dark;', ...modeVars(tokens)], '    '));
        }
      }
    }
    if (darkMediaRules.length > 0) {
      rules.push(`  @media (prefers-color-scheme: dark) {\n${darkMediaRules.join('\n')}\n  }`);
    }

    const lenses = Object.entries(pack.lenses).map(
      ([name, lens]) =>
        `/* monok-graphic: SVG feDisplacementMap refraction lens for Liquid Glass (${kebab(name)}) */\n      ${varPrefix}-lens-${kebab(name)}: ${lensFilter(lens)};`
    );
    rules.push(
      `  @supports (-webkit-app-region: none) {\n${rule([scope], lenses, '    ')}\n  }`
    );

    const nativeTokens = Object.fromEntries(
      Object.entries(pack.presets).map(([preset, modes]) => [
        preset,
        Object.fromEntries(
          Object.entries(modes).map(([mode, t]) => {
            const spring = ([response, damping]: [number, number]) => {
              const speed = (2 * Math.PI) / response;
              return { rn: { stiffness: Math.round(speed ** 2), damping: Number((2 * damping * speed).toFixed(1)), mass: 1 } };
            };
            const { press, glide, open, sheet, lift } = pack.springs;
            return [
              mode,
              {
                colors: {
                  ...t.colors,
                  surface: t.colors.content,
                  hover: t.colors.well,
                  controlBorder: t.colors.controlEdge,
                  border: t.colors.hairline,
                  danger: t.colors.dangerText,
                  amber: t.colors.warningAccent,
                },
                radii: t.radii,
                spacing: t.spacing,
                typography: t.typography,
                elevations: {},
                shadows: { glass: t.effects.shadowGlass, panel: t.effects.shadowPanel, knob: t.effects.shadowKnob },
                motion: {
                  press: spring(press!),
                  thumb: spring(lift!),
                  open: spring(open!),
                  sheet: spring(sheet!),
                  bouncy: spring(glide!),
                },
              },
            ];
          })
        ),
      ])
    );

    return {
      tokensCss: `@layer monok.tokens {\n${rules.join('\n')}\n}\n`,
      rnTokensTs: `/* Generated from tokens.json. */\nexport const nativeTokens = ${JSON.stringify(nativeTokens, null, 2)};\n`,
    };
  }

  // Sculpted Solid
  const pack = JSON.parse(raw) as SolidPack;
  const modeVars = (tokens: SolidModeTokens): string[] => {
    const vars = (group: string, values: Record<string, string | number>, unit = '') =>
      Object.entries(values).map(([k, v]) => `${varPrefix}-${group}${kebab(k)}: ${v}${unit};`);
    return [
      ...vars('', tokens.colors),
      ...vars('radius-', tokens.radii, 'px'),
      ...vars('space-', tokens.spacing, 'px'),
      `${varPrefix}-font-sans: ${tokens.typography.fontSans};`,
      ...vars('text-', tokens.typography.sizes, 'px'),
      ...Object.entries(tokens.elevations).map(([k, e]) => `${varPrefix}-shadow-${kebab(k)}: ${e.css};`),
      ...Object.entries(tokens.motion).flatMap(([name, m]) => [
        `${varPrefix}-ease-${kebab(name)}: ${m.cssEasing};`,
        `${varPrefix}-dur-${kebab(name)}: ${m.durationMs}ms;`,
      ]),
    ];
  };

  const rules: string[] = [rule([scope], ['color-scheme: light;'])];
  const darkMediaRules: string[] = [];

  for (const [preset, modes] of Object.entries(pack.presets)) {
    for (const [mode, tokens] of Object.entries(modes)) {
      const selectors: string[] = [`${scope}[data-preset="${preset}"][data-mode="${mode}"]`];
      if (mode === 'light') selectors.push(`${scope}[data-preset="${preset}"]`);
      if (preset === pack.defaultPreset) {
        selectors.push(`${scope}[data-mode="${mode}"]`);
        if (mode === 'light') selectors.push(scope);
      }
      const extra = mode === 'dark' ? ['color-scheme: dark;'] : [];
      rules.push(rule(selectors.reverse(), [...extra, ...modeVars(tokens)]));
      if (mode === 'dark') {
        const mediaSel =
          preset === pack.defaultPreset
            ? `${scope}:not([data-mode="light"])`
            : `${scope}[data-preset="${preset}"]:not([data-mode="light"])`;
        darkMediaRules.push(rule([mediaSel], ['color-scheme: dark;', ...modeVars(tokens)], '    '));
      }
    }
  }
  if (darkMediaRules.length > 0) {
    rules.push(`  @media (prefers-color-scheme: dark) {\n${darkMediaRules.join('\n')}\n  }`);
  }

  const presetKeys = Object.keys(pack.presets);
  const rnTokensTs = `/* Generated from tokens.json. */
import type { ColorMode, DesignPackModeTokens } from '@monok-ui/tokens';

export const designPackTokens = ${JSON.stringify(pack, null, 2)} as const;

export type SolidPresetName = ${presetKeys.map((k) => `'${k}'`).join(' | ')};

export function resolveDesignPackTokens(
  preset: string = '${pack.defaultPreset}',
  mode: ColorMode = 'light'
): DesignPackModeTokens {
  const presets = designPackTokens.presets as unknown as Record<string, Record<string, DesignPackModeTokens>>;
  const bucket = presets[preset] ?? presets['${pack.defaultPreset}']!;
  return (bucket[mode] ?? bucket.light)!;
}
`;

  return {
    tokensCss: `@layer monok.tokens {\n${rules.join('\n')}\n}\n`,
    rnTokensTs,
  };
}
