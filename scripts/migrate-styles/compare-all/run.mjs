import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const rootDir = process.cwd();
const baseDir = path.join(rootDir, 'scripts/migrate-styles/compare-all');
const genDir = path.join(baseDir, 'gen');
const diffsDir = path.join(baseDir, 'diffs');
fs.rmSync(diffsDir, { recursive: true, force: true });
fs.mkdirSync(diffsDir, { recursive: true });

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

let port = 4530;
while (port < 4650 && (!(await isPortFree(port)) || !(await isPortFree(port + 1)))) port += 2;
console.log(`Starting compare-all Vite server on port ${port}`);

const server = await createServer({
  root: genDir,
  server: { host: '127.0.0.1', port, strictPort: true },
  resolve: {
    preserveSymlinks: false,
    dedupe: ['react', 'react-dom'],
    alias: {
      '@monok-ui/react': path.join(rootDir, 'packages/react/dist/index.js'),
      '@monok-ui/core': path.join(rootDir, 'packages/core/dist/index.js'),
      '@monok-ui/dom': path.join(rootDir, 'packages/dom/dist/index.js'),
      '@monok-ui/adapters/react': path.join(rootDir, 'packages/adapters/dist/react/index.js'),
      '@monok-ui/design-liquid-glass/core.css': path.join(rootDir, 'design-packs/liquid-glass/dist/core.css'),
      '@monok-ui/design-liquid-glass/motion': path.join(rootDir, 'design-packs/liquid-glass/dist/motion/index.js'),
      '@monok-ui/design-sculpted-solid/core.css': path.join(rootDir, 'design-packs/sculpted-solid/dist/core.css'),
      'lucide-react': path.join(rootDir, 'styles/liquid-glass/node_modules/lucide-react'),
    },
  },
  logLevel: 'warn',
});
await server.listen();

const browser = await chromium.launch({
  executablePath: 'E:\\AI_Cache\\playwright\\chromium-1243\\chrome-win64\\chrome.exe',
});

const harnessSrc = fs.readFileSync(path.join(rootDir, 'packages/conformance/browser/react/harness.tsx'), 'utf8');
const sceneKeys = [...harnessSrc.slice(harnessSrc.indexOf('const scenes:')).matchAll(/^  (?:'([a-z0-9-]+)'|([a-z][a-zA-Z0-9-]*))\(\)/gm)].map(m => m[1] || m[2]);
const filterScenes = process.env.SCENES ? new Set(process.env.SCENES.split(',')) : null;
const scenes = filterScenes ? sceneKeys.filter(s => filterScenes.has(s)) : sceneKeys;

const styles = [
  { id: 'glass', newPage: 'new-glass.html' },
  { id: 'solid', newPage: 'new-solid.html' },
];
const modes = ['light', 'dark'];

const diffPage = await browser.newPage();
await diffPage.setContent('<html><body><canvas id="c"></canvas></body></html>');

async function comparePngBuffers(bufA, bufB) {
  const b64A = bufA.toString('base64');
  const b64B = bufB.toString('base64');
  return diffPage.evaluate(async ({ a, b }) => {
    const load = (src) => new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = 'data:image/png;base64,' + src;
    });
    const [imgA, imgB] = await Promise.all([load(a), load(b)]);
    const w = Math.max(imgA.width, imgB.width);
    const h = Math.max(imgA.height, imgB.height);
    const ca = document.createElement('canvas');
    const cb = document.createElement('canvas');
    ca.width = cb.width = w;
    ca.height = cb.height = h;
    const xa = ca.getContext('2d');
    const xb = cb.getContext('2d');
    xa.drawImage(imgA, 0, 0);
    xb.drawImage(imgB, 0, 0);
    const da = xa.getImageData(0, 0, w, h).data;
    const db = xb.getImageData(0, 0, w, h).data;
    let diff = 0;
    const total = w * h;
    for (let i = 0; i < da.length; i += 4) {
      if (
        Math.abs(da[i] - db[i]) > 6 ||
        Math.abs(da[i + 1] - db[i + 1]) > 6 ||
        Math.abs(da[i + 2] - db[i + 2]) > 6 ||
        Math.abs(da[i + 3] - db[i + 3]) > 6
      ) {
        diff++;
      }
    }
    const sizeChanged = imgA.width !== imgB.width || imgA.height !== imgB.height;
    return { pct: Number(((diff / total) * 100).toFixed(2)), w, h, sizeChanged, oldSize: [imgA.width, imgA.height], newSize: [imgB.width, imgB.height] };
  }, { a: b64A, b: b64B });
}

async function stitchSideBySide(bufA, bufB) {
  return diffPage.evaluate(async ({ a, b }) => {
    const load = (src) => new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = 'data:image/png;base64,' + src;
    });
    const [imgA, imgB] = await Promise.all([load(a), load(b)]);
    const w = Math.max(imgA.width, imgB.width);
    const h = Math.max(imgA.height, imgB.height);
    const c = document.createElement('canvas');
    c.width = w * 2 + 12;
    c.height = h;
    const x = c.getContext('2d');
    x.fillStyle = '#ff00ff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(imgA, 0, 0);
    x.drawImage(imgB, w + 12, 0);
    return c.toDataURL('image/png').split(',')[1];
  }, { a: bufA.toString('base64'), b: bufB.toString('base64') });
}

const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' });
const flagged = [];
let totalChecks = 0;
let consoleErrors = [];
page.on('pageerror', (e) => consoleErrors.push(e.message));

try {
  for (const style of styles) {
    for (const mode of modes) {
      let styleDiffs = 0;
      for (const scene of scenes) {
        totalChecks++;
        consoleErrors = [];
        await page.goto(`http://127.0.0.1:${port}/old.html?design=${style.id}&mode=${mode}&scene=${scene}`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(180);
        const oldBuf = await page.screenshot({ fullPage: true, animations: 'disabled' });
        const oldErrs = [...consoleErrors];

        consoleErrors = [];
        await page.goto(`http://127.0.0.1:${port}/${style.newPage}?design=${style.id}&mode=${mode}&scene=${scene}`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(180);
        const newBuf = await page.screenshot({ fullPage: true, animations: 'disabled' });
        const newErrs = [...consoleErrors];

        const cmp = await comparePngBuffers(oldBuf, newBuf);
        if (cmp.pct > 0.5 || cmp.sizeChanged || newErrs.length > 0) {
          styleDiffs++;
          flagged.push({ style: style.id, mode, scene, ...cmp, oldErrs, newErrs });
          const stitched = await stitchSideBySide(oldBuf, newBuf);
          fs.writeFileSync(path.join(diffsDir, `${style.id}-${mode}-${scene}.png`), Buffer.from(stitched, 'base64'));
        }
      }
      console.log(`[${style.id}/${mode}] checked ${scenes.length} scenes, ${styleDiffs} flagged (>0.5% diff, size change, or error)`);
    }
  }
} finally {
  await browser.close();
  await server.close();
}

console.log(`\n=== SUMMARY (${totalChecks} total comparisons) ===`);
if (flagged.length === 0) {
  console.log('ALL SCENES MATCH WITHIN 0.5%!');
} else {
  for (const f of flagged.sort((a, b) => b.pct - a.pct)) {
    const sz = f.sizeChanged ? ` SIZE(${f.oldSize.join('x')} -> ${f.newSize.join('x')})` : '';
    const err = f.newErrs.length ? ` ERR(${f.newErrs.join(' | ')})` : '';
    console.log(`  ${f.style}/${f.mode}/${f.scene}: ${f.pct}%${sz}${err}`);
  }
}
