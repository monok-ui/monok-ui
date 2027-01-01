import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withoutDir } from '@monok-ui/build';
import { toWxss } from './wxss.js';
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

const colorSchemeCss = [
  '@layer monok.tokens {',
  '  [data-mk-design="solid"] {',
  '    color-scheme: light;',
  '  }',
  '  [data-mk-design="solid"][data-mk-mode="dark"] {',
  '    color-scheme: dark;',
  '  }',
  '}',
].join('\n');
const webTokensCss = `${compiled.webCss}\n${colorSchemeCss}\n`;

fs.writeFileSync(path.join(distDir, 'tokens.web.css'), webTokensCss, 'utf8');
fs.writeFileSync(path.join(distDir, 'tokens.mp.wxss'), compiled.mpWxss, 'utf8');
fs.writeFileSync(path.join(distDir, 'tokens.native.json'), compiled.nativeJson, 'utf8');
fs.writeFileSync(path.join(pkgDir, 'src', 'generated-tokens.ts'), compiled.rnTs, 'utf8');

/** Styles behind the listed components. Shipped alone as `core.css`. */
const coreFiles = [
  'field.css',
  'button.css',
  'input.css',
  'checkbox.css',
  'switch.css',
  'popup.css',
  'select.css',
  'menu.css',
  'dialog.css',
  'tabs.css',
  'toast.css',
  'value-controls.css',
  'picker-controls.css',
  'display-components.css',
  'navigation.css',
  'table.css',
  'actions.css',
  'feedback.css',
  'wheel.css',
  'chat.css',
  'lists.css',
  'overlay-components.css',
  'bars.css',
  'tab-bar-shapes.css',
  'surfaces.css',
  'media.css',
  'extras.css',
];

const componentFiles = [
  ...coreFiles,
  'layout.css',
  'display.css',
  'slider.css',
  'pin-input.css',
  'accordion.css',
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
  'wave45.css',
  'wave46.css',
  'wave47.css',
  'wave50.css',
  'wave52.css',
  'wave53.css',
  'wave54.css',
  'wave56.css',
  'wave57.css',
  'wave58.css',
  'wave60.css',
  'wave61.css',
  'wave62.css',
  'wave63.css',
  'wave67.css',
  'input-group.css',
  'spinner.css',
  'button-group.css',
  'fieldset.css',
  'separator.css',
  'kbd-chord.css',
  'skeleton-a11y.css',
  'highlight-match.css',
  'a11y-webview.css',
];
const componentCssChunks: string[] = [];

for (const file of componentFiles) {
  const css = withoutDir(fs.readFileSync(path.join(stylesDir, file), 'utf8'));
  fs.writeFileSync(path.join(distDir, file), css, 'utf8');
  componentCssChunks.push(css);
}

const fullWebCss = [
  '/* Monok UI Official Design Pack: Sculpted Solid (zero-blur, scoped --mk-solid-*) */',
  '@layer monok.tokens, monok.components;',
  '',
  compileAppEnvironmentCss(),
  '',
  webTokensCss,
  ...componentCssChunks,
].join('\n');

fs.writeFileSync(path.join(distDir, 'index.css'), fullWebCss, 'utf8');

const coreCss = [
  '/* Monok UI: Sculpted Solid tokens and the twelve listed components */',
  '@layer monok.tokens, monok.components;',
  webTokensCss,
  ...coreFiles.map((file) => withoutDir(fs.readFileSync(path.join(stylesDir, file), 'utf8'))),
].join('\n');
fs.writeFileSync(path.join(distDir, 'core.css'), coreCss, 'utf8');

const wxssHeader = [
  '/* Monok UI Sculpted Solid for mini-programs. Sizes stay in px. */',
  '.mk-solid-button__root::after { border: none; }',
];
const writeWxss = (name: string, files: string[]) => {
  const rules = files.map((file) => toWxss(fs.readFileSync(path.join(stylesDir, file), 'utf8')));
  fs.writeFileSync(
    path.join(mpDir, name),
    [...wxssHeader, compiled.mpWxss, ...rules.filter(Boolean)].join('\n'),
    'utf8'
  );
};
/** Separate list for mini-programs so web `core.css` stays unchanged. */
const miniProgramFiles = [
  ...coreFiles,
  'slider.css',
  'pin-input.css',
  'accordion.css',
  'spinner.css',
  'display.css',
  'mini-program.css',
];
writeWxss('index.wxss', componentFiles.filter((file) => file !== 'a11y-webview.css'));
writeWxss('core.wxss', miniProgramFiles);

console.log(
  `[design-sculpted-solid] Built tokens (web/mp/rn/native.json) + ${componentFiles.length} component CSS files + WXSS.`
);
