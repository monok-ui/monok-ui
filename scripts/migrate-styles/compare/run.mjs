import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const rootDir = process.cwd();
const compareDir = path.join(rootDir, 'scripts/migrate-styles/compare');
const { createServer } = await import(
  pathToFileURL(path.join(rootDir, 'packages/conformance/node_modules/vite/dist/node/index.js')).href
);
const { chromium } = require(
  path.join(rootDir, 'packages/conformance/node_modules/@playwright/test')
);

async function isPortFree(port) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once('error', () => resolve(false));
    srv.once('listening', () => srv.close(() => resolve(true)));
    srv.listen(port, '127.0.0.1');
  });
}

let port = 4520;
while (port < 4600 && (!(await isPortFree(port)) || !(await isPortFree(port + 1)))) port += 2;
console.log(`Starting Vite comparison server on port ${port}`);

const server = await createServer({
  root: compareDir,
  server: { host: '127.0.0.1', port, strictPort: true },
  resolve: {
    preserveSymlinks: false,
    dedupe: ['react', 'react-dom', 'vue', '@angular/core', '@angular/common', '@angular/platform-browser'],
    alias: {
      '@monok-ui/react': path.join(rootDir, 'packages/react/dist/index.js'),
      '@monok-ui/vue': path.join(rootDir, 'packages/vue/dist/index.js'),
      '@monok-ui/angular': path.join(rootDir, 'packages/angular/dist/index.js'),
      '@monok-ui/core': path.join(rootDir, 'packages/core/dist/index.js'),
      '@monok-ui/dom': path.join(rootDir, 'packages/dom/dist/index.js'),
      '@monok-ui/adapters/react': path.join(rootDir, 'packages/adapters/dist/react/index.js'),
      '@monok-ui/adapters/vue': path.join(rootDir, 'packages/adapters/dist/vue/index.js'),
      '@monok-ui/adapters/angular': path.join(rootDir, 'packages/adapters/dist/angular/index.js'),
      '@monok-ui/design-liquid-glass/tokens.css': path.join(rootDir, 'design-packs/liquid-glass/dist/tokens.web.css'),
      '@monok-ui/design-liquid-glass': path.join(rootDir, 'design-packs/liquid-glass/dist'),
      'lucide-react': path.join(rootDir, 'styles/liquid-glass/node_modules/lucide-react'),
      '@lucide/vue': path.join(rootDir, 'styles/liquid-glass/node_modules/@lucide/vue'),
      '@lucide/angular': path.join(rootDir, 'styles/liquid-glass/node_modules/@lucide/angular'),
    },
  },
  logLevel: 'warn',
});
await server.listen();

const browser = await chromium.launch({
  executablePath: 'E:\\AI_Cache\\playwright\\chromium-1243\\chrome-win64\\chrome.exe',
});
const outDir = path.join(compareDir, 'out');
fs.mkdirSync(outDir, { recursive: true });

const PROPS = [
  'color', 'backgroundColor', 'backgroundImage', 'borderRadius', 'height', 'paddingLeft',
  'paddingRight', 'fontSize', 'fontWeight', 'lineHeight', 'boxShadow', 'backdropFilter',
  'borderTopColor', 'borderTopWidth', 'opacity',
];

async function readStyles(page, selector) {
  return page.evaluate(({ sel, props }) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    const out = {};
    for (const p of props) out[p] = cs[p];
    return out;
  }, { sel: selector, props: PROPS });
}

function diffStyles(label, oldStyle, newStyle) {
  if (!oldStyle || !newStyle) {
    console.log(`  [MISSING] ${label}: old=${Boolean(oldStyle)} new=${Boolean(newStyle)}`);
    return 1;
  }
  let diffs = 0;
  for (const p of PROPS) {
    if (oldStyle[p] !== newStyle[p]) {
      console.log(`  [DIFF] ${label}.${p}: old="${oldStyle[p]}" vs new="${newStyle[p]}"`);
      diffs++;
    }
  }
  if (diffs === 0) console.log(`  [MATCH] ${label}`);
  return diffs;
}

let totalDiffs = 0;

try {
  const fws = process.env.FW ? process.env.FW.split(',') : ['react', 'vue', 'angular'];
  for (const fw of fws) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await page.goto(`http://127.0.0.1:${port}/${fw}.html?mode=light`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(outDir, `${fw}-light.png`), fullPage: true });
    console.log(`\n=== ${fw.toUpperCase()} (light) ===`);
    if (errors.length) console.log('  CONSOLE ERRORS:', errors);

    totalDiffs += diffStyles('button[primary]', await readStyles(page, '#old [data-scope="button"][data-variant="primary"]'), await readStyles(page, '#new .mk-glass-button[data-variant="primary"]'));
    totalDiffs += diffStyles('button[surface]', await readStyles(page, '#old [data-scope="button"][data-variant="surface"]'), await readStyles(page, '#new .mk-glass-button[data-variant="surface"]'));
    totalDiffs += diffStyles('button[ink]', await readStyles(page, '#old [data-scope="button"][data-variant="ink"]'), await readStyles(page, '#new .mk-glass-button[data-variant="ink"]'));
    totalDiffs += diffStyles('button[danger]', await readStyles(page, '#old [data-scope="button"][data-variant="danger"]'), await readStyles(page, '#new .mk-glass-button[data-variant="danger"]'));
    totalDiffs += diffStyles('button[ghost]', await readStyles(page, '#old [data-scope="button"][data-variant="ghost"]'), await readStyles(page, '#new .mk-glass-button[data-variant="ghost"]'));
    totalDiffs += diffStyles('tabs-list', await readStyles(page, '#old [data-scope="tabs"][data-part="list"]'), await readStyles(page, '#new .mk-glass-tabs-list'));
    totalDiffs += diffStyles('tabs-trigger[active]', await readStyles(page, '#old [data-scope="tabs"][data-part="trigger"][data-state="active"]'), await readStyles(page, '#new .mk-glass-tabs-trigger[data-state="active"]'));
    totalDiffs += diffStyles('select-trigger', await readStyles(page, '#old [data-scope="select"][data-part="trigger"]'), await readStyles(page, '#new .mk-glass-select-trigger'));

    // Click select triggers to compare open listbox
    await page.click('#old [data-scope="select"][data-part="trigger"]');
    await page.waitForTimeout(250);
    const oldLb = await readStyles(page, '[data-mk-portal] [data-scope="select"][data-part="listbox"]');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    await page.click('#new .mk-glass-select-trigger');
    await page.waitForTimeout(250);
    const newLb = await readStyles(page, '[data-mk-portal] .mk-glass-select-listbox');
    totalDiffs += diffStyles('select-listbox', oldLb, newLb);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);

    // Click dialog triggers to compare open dialog
    await page.click('#old [data-scope="dialog"][data-part="trigger"], #old .row:last-child button');
    await page.waitForTimeout(350);
    const oldDlg = await readStyles(page, '[data-mk-portal] [data-scope="dialog"][data-part="content"]');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    await page.click('#new .mk-glass-dialog-trigger, #new .row:last-child button');
    await page.waitForTimeout(350);
    const newDlg = await readStyles(page, '[data-mk-portal] .mk-glass-dialog-content');
    totalDiffs += diffStyles('dialog-content', oldDlg, newDlg);

    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
console.log(`\nTotal computed-style diffs: ${totalDiffs}`);
