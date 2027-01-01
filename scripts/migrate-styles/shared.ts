import fs from 'node:fs';
import path from 'node:path';
import type { StyleConfig } from './config.js';

/** Generates English-only messages.ts from packages/core/src/machines/i18n.ts. */
export function generateMessages(rootDir: string, outDir: string): void {
  const coreI18n = fs.readFileSync(path.join(rootDir, 'packages/core/src/machines/i18n.ts'), 'utf8');
  const ifaceMatch = coreI18n.match(/export interface MonokMessages \{[\s\S]*?\n\}/);
  const enMatch = coreI18n.match(/'en-US': \{([\s\S]*?)\n  \},/);
  if (!ifaceMatch || !enMatch) {
    throw new Error('Could not extract MonokMessages / en-US bundle from packages/core/src/machines/i18n.ts');
  }
  const iface = ifaceMatch[0].replace('export interface MonokMessages', 'export interface Messages');
  const content = `${iface}

export const DEFAULT_MESSAGES: Readonly<Messages> = {${enMatch[1]}
};

export function formatMessage(
  template: string,
  params?: Readonly<Record<string, string | number>>
): string {
  if (!params) return template;
  return template.replace(/\\{([a-zA-Z0-9_]+)\\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}

export interface Translator {
  locale: string;
  direction: 'ltr' | 'rtl';
  messages: Messages;
  t: (key: keyof Messages, params?: Readonly<Record<string, string | number>>) => string;
}

export function createStyleTranslator(overrides?: Partial<Messages>): Translator {
  const messages: Messages = overrides ? { ...DEFAULT_MESSAGES, ...overrides } : { ...DEFAULT_MESSAGES };
  return {
    locale: 'en-US',
    direction: 'ltr',
    messages,
    t(key, params) {
      return formatMessage(messages[key], params);
    },
  };
}
`;
  fs.writeFileSync(path.join(outDir, 'src/shared/messages.ts'), content, 'utf8');
}

/** Copies Liquid Glass motion helpers and prefixes custom properties written inside them. */
export function migrateMotion(rootDir: string, style: StyleConfig, outDir: string): void {
  if (!style.hasMotion) return;
  const srcDir = path.join(rootDir, style.designPackDir, 'src/motion');
  const dstDir = path.join(outDir, 'src/shared/motion');
  fs.mkdirSync(dstDir, { recursive: true });
  for (const file of fs.readdirSync(srcDir).filter((f) => f.endsWith('.ts'))) {
    let raw = fs.readFileSync(path.join(srcDir, file), 'utf8');
    // Prefix custom properties written inside motion files (`--mk-glow*`, `--mk-selection-*`, `--mk-slider-size`, etc.)
    raw = raw.replace(/--mk-(?!glass-)([a-z0-9-]+)/gi, '--mk-glass-$1');
    fs.writeFileSync(path.join(dstDir, file), raw, 'utf8');
  }
}

/** Writes src/shared/rn-design.ts (merging packages/react-native/src/design.ts + design-pack rn.ts). */
export function migrateRnDesign(rootDir: string, style: StyleConfig, outDir: string): void {
  const designInterface = fs
    .readFileSync(path.join(rootDir, 'packages/react-native/src/design.ts'), 'utf8')
    .replaceAll('@monok-ui/tokens', '@monok-ui/tokens');
  let packRn = fs.readFileSync(path.join(rootDir, style.designPackDir, 'src/rn.ts'), 'utf8');
  // Fix any `as unknown as` in solid rn.ts if untouched — keeping as-is since it already exists
  if (style.id === 'glass') {
    packRn = packRn.replace('./generated-tokens.js', './generated-tokens.js');
  } else {
    packRn = packRn.replace('./generated-tokens.js', './generated-tokens.js');
  }
  fs.writeFileSync(path.join(outDir, 'src/shared/design-types.ts'), designInterface, 'utf8');
  fs.writeFileSync(path.join(outDir, 'src/shared/rn-design.ts'), packRn, 'utf8');
}
