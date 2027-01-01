import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileDesignPackTokens, type DesignPackTokenDefinition } from '@monok-ui/tokens';

const pkgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(pkgDir, 'dist');
const stylesDir = path.join(pkgDir, 'src', 'styles');
fs.mkdirSync(distDir, { recursive: true });

const pack = JSON.parse(
  fs.readFileSync(path.join(pkgDir, 'tokens.json'), 'utf8')
) as DesignPackTokenDefinition;
const compiled = compileDesignPackTokens(pack);
const colorSchemeCss = [
  '@layer monok.tokens {',
  '  [data-mk-design="nocturne"] {',
  '    color-scheme: light;',
  '  }',
  '  [data-mk-design="nocturne"][data-mk-mode="dark"] {',
  '    color-scheme: dark;',
  '  }',
  '}',
].join('\n');
const webTokensCss = `${compiled.webCss}\n${colorSchemeCss}\n`;

fs.writeFileSync(path.join(distDir, 'tokens.web.css'), webTokensCss, 'utf8');
fs.writeFileSync(path.join(distDir, 'tokens.native.json'), compiled.nativeJson, 'utf8');

const componentCss = ['button.css', 'dock.css', 'media.css'].map((file) => {
  const css = fs.readFileSync(path.join(stylesDir, file), 'utf8');
  fs.writeFileSync(path.join(distDir, file), css, 'utf8');
  return css;
});

fs.writeFileSync(
  path.join(distDir, 'index.css'),
  ['@layer monok.tokens, monok.components;', webTokensCss, ...componentCss].join('\n'),
  'utf8'
);
