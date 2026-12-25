import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileDesignPackTokens, type DesignPackTokenDefinition } from '@monok-ui/tokens';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgDir = path.resolve(__dirname, '..');
const distDir = path.join(pkgDir, 'dist');
fs.mkdirSync(distDir, { recursive: true });

const pack = JSON.parse(
  fs.readFileSync(path.join(pkgDir, 'tokens.json'), 'utf8')
) as DesignPackTokenDefinition;
const compiled = compileDesignPackTokens(pack);

const componentCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="button"][data-part="root"] {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 10px 20px;
    border-radius: var(--mk-editorial-radius-button);
    border: 1px solid var(--mk-editorial-border);
    background: var(--mk-editorial-action-background);
    color: var(--mk-editorial-action-foreground);
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-md);
    cursor: pointer;
    overflow: hidden;
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="rollup-track"] {
    display: inline-flex;
    flex-direction: column;
    height: 1.25em;
    overflow: hidden;
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="root"]:hover [data-part="rollup-line"] {
    transform: translateY(-100%);
    transition: transform var(--mk-editorial-dur-rollup) var(--mk-editorial-ease-rollup);
  }
}
`;

fs.writeFileSync(path.join(distDir, 'tokens.web.css'), compiled.webCss, 'utf8');
fs.writeFileSync(path.join(distDir, 'tokens.native.json'), compiled.nativeJson, 'utf8');
fs.writeFileSync(
  path.join(distDir, 'index.css'),
  `@layer monok.tokens, monok.components;\n${compiled.webCss}\n${componentCss}`,
  'utf8'
);
console.log('[design-editorial] Built scoped editorial tokens & CSS.');
