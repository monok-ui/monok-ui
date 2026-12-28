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
fs.writeFileSync(path.join(distDir, 'tokens.web.css'), compiled.webCss, 'utf8');
fs.writeFileSync(path.join(distDir, 'tokens.native.json'), compiled.nativeJson, 'utf8');

const componentCss = ['button.css', 'dock.css'].map((file) => {
  const css = fs.readFileSync(path.join(stylesDir, file), 'utf8');
  fs.writeFileSync(path.join(distDir, file), css, 'utf8');
  return css;
});

fs.writeFileSync(
  path.join(distDir, 'index.css'),
  ['@layer monok.tokens, monok.components;', compiled.webCss, ...componentCss].join('\n'),
  'utf8'
);

/**
 * The same tokens for components that are copied into an app. They work without a provider: dark and
 * `azure` apply everywhere. `data-mk-design`, `data-mk-preset` and `data-mk-mode` together change a part of the page.
 */
const start = compiled.webCss.indexOf(`[data-mk-design="${pack.designId}"][data-mk-mode="dark"]`);
const defaults = compiled.webCss.slice(compiled.webCss.indexOf('{', start) + 1, compiled.webCss.indexOf('}', start));
fs.writeFileSync(
  path.resolve(pkgDir, '../../registry/sources/nocturne/react-web/nocturne.css'),
  `/* Generated from design-packs/nocturne/tokens.json. Only defines variables.\n   To change one, set it in your own stylesheet: adding another component replaces this file. */\n@layer monok.tokens {\n  :root {${defaults}}\n}\n${compiled.webCss}`,
  'utf8'
);
