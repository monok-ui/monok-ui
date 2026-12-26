import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  compileAppEnvironmentCss,
  compileDesignPackTokens,
  type DesignPackTokenDefinition,
} from '@monok-ui/tokens';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgDir = path.resolve(__dirname, '..');
const distDir = path.join(pkgDir, 'dist');
const mpDir = path.join(distDir, 'mp');
const stylesDir = path.join(pkgDir, 'src', 'styles');

fs.mkdirSync(mpDir, { recursive: true });

const rawTokens = fs.readFileSync(path.join(pkgDir, 'tokens.json'), 'utf8');
const pack = JSON.parse(rawTokens) as DesignPackTokenDefinition;
const compiled = compileDesignPackTokens(pack);

fs.writeFileSync(path.join(distDir, 'tokens.web.css'), compiled.webCss, 'utf8');
fs.writeFileSync(path.join(distDir, 'tokens.mp.wxss'), compiled.mpWxss, 'utf8');
fs.writeFileSync(path.join(distDir, 'tokens.native.json'), compiled.nativeJson, 'utf8');
fs.writeFileSync(path.join(pkgDir, 'src', 'generated-tokens.ts'), compiled.rnTs, 'utf8');

const componentFiles = [
  'layout.css',
  'display.css',
  'button.css',
  'switch.css',
  'checkbox.css',
  'input.css',
  'slider.css',
  'pin-input.css',
  'dialog.css',
  'tabs.css',
  'accordion.css',
  'toast.css',
  'ai.css',
  'saas.css',
  'interactive.css',
  'overlays.css',
  'batch6.css',
  'menus-and-calendar.css',
  'consumer-mobile.css',
  'wave4.css',
  'wave7.css',
  'wave15.css',
  'wave18.css',
  'wave26.css',
  'wave32.css',
  'wave33.css',
  'wave34.css',
  'wave35.css',
  'wave36.css',
  'wave38.css',
  'wave39.css',
  'wave40.css',
  'wave41.css',
  'wave42.css',
  'wave43.css',
  'wave44.css',
  'wave45.css',
  'wave46.css',
  'wave47.css',
  'wave48.css',
  'wave50.css',
  'wave52.css',
  'wave53.css',
  'wave54.css',
  'wave56.css',
  'wave57.css',
  'wave58.css',
  'wave59.css',
  'wave60.css',
  'wave61.css',
  'wave62.css',
  'wave63.css',
  'wave64.css',
  'wave65.css',
  'wave66.css',
  'wave67.css',
  'wave68.css',
  'input-group.css',
  'spinner.css',
  'button-group.css',
  'http-header.css',
  'mime-type.css',
  'drawer-mode.css',
  'number-field.css',
  'accept-language.css',
  'fieldset.css',
  'safe-origin.css',
  'separator.css',
  'csp-policy.css',
  'progress-label.css',
  'range-header.css',
  'kbd-chord.css',
  'link-header.css',
  'skeleton-a11y.css',
  'content-encoding.css',
  'highlight-match.css',
  'hsts-header.css',
  'vary-header.css',
  'download-trigger.css',
  'http-status.css',
  'aspect-crop.css',
  'a11y-webview.css',
];
const componentCssChunks: string[] = [];

for (const file of componentFiles) {
  const css = fs.readFileSync(path.join(stylesDir, file), 'utf8');
  fs.writeFileSync(path.join(distDir, file), css, 'utf8');
  componentCssChunks.push(css);
}

const fullWebCss = [
  '/* Monok UI Official Design Pack: Sculpted Solid (zero-blur, scoped --mk-solid-*) */',
  '@layer monok.tokens, monok.components;',
  '',
  compileAppEnvironmentCss(),
  '',
  compiled.webCss,
  ...componentCssChunks,
].join('\n');

fs.writeFileSync(path.join(distDir, 'index.css'), fullWebCss, 'utf8');

/**
 * Mini-Program WXSS transform (ADR-001):
 * - Strips `@layer ... { ... }` wrappers unsupported in MP runtimes
 * - Rewrites attribute selectors to MP-safe class selectors
 * - Adds WeChat `<button>::after { border: none; }` reset
 * - Never globally converts `px` to `rpx`
 */
function stripMediaBlock(css: string, marker: string): string {
  let out = css;
  while (true) {
    const start = out.indexOf(marker);
    if (start === -1) break;
    const openBrace = out.indexOf('{', start);
    if (openBrace === -1) break;
    let depth = 0;
    let end = openBrace;
    while (end < out.length) {
      if (out[end] === '{') depth += 1;
      else if (out[end] === '}') {
        depth -= 1;
        if (depth === 0) break;
      }
      end += 1;
    }
    out = out.slice(0, start) + out.slice(end + 1);
  }
  return out;
}

function stripUnsupportedMpMedia(css: string): string {
  return stripMediaBlock(
    stripMediaBlock(css, '@media (forced-colors: active)'),
    '@media (prefers-contrast: more)'
  );
}

function transformToMpWxss(tokensWxss: string, componentCss: string[]): string {
  const transformedComponents = componentCss.map((chunk) =>
    stripUnsupportedMpMedia(chunk)
      .replace(/@layer\s+[\w.]+\s*\{/g, '')
      .replace(/\n\}\s*$/g, '\n')
      .replace(/\[data-mk-design="solid"\]/g, '.mk-design-solid')
      .replace(/\[data-scope="(\w+)"\]\[data-part="([\w-]+)"\]/g, '.mk-solid-$1__$2')
      .replace(/\[data-part="([\w-]+)"\]/g, '.mk-solid-part__$1')
      .replace(/\[data-variant="([\w-]+)"\]/g, '.mk-variant-$1')
      .replace(/\[data-size="([\w-]+)"\]/g, '.mk-size-$1')
      .replace(/\[data-state="([\w-]+)"\]/g, '.mk-state-$1')
      .replace(/\[data-pressed="true"\]/g, '.mk-pressed')
      .replace(/\[data-disabled="true"\]/g, '.mk-disabled')
      .replace(/:not\(\[[^\]]+\]\)/g, '')
      .replace(/:focus-visible/g, '.mk-focus-visible')
  );

  return [
    '/* Monok UI Sculpted Solid — Mini-Program WXSS (px preserved, zero global rpx conversion) */',
    '.mk-solid-button__root::after { border: none; }',
    tokensWxss,
    ...transformedComponents,
  ].join('\n');
}

const fullMpWxss = transformToMpWxss(
  compiled.mpWxss,
  componentCssChunks.filter((_, i) => componentFiles[i] !== 'a11y-webview.css')
);
fs.writeFileSync(path.join(mpDir, 'index.wxss'), fullMpWxss, 'utf8');

console.log(
  `[design-sculpted-solid] Built tokens (web/mp/rn/native.json) + ${componentFiles.length} component CSS files + WXSS.`
);
