import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../../..');
const cacheDir = path.resolve(here, '../node_modules/.cache/angular-linker');
const req = createRequire(import.meta.url);

/**
 * Collects every value symbol imported from `@lucide/angular` across workspace sources
 * so the Vite dev server only links and ships the icons that our packages actually use.
 */
function collectUsedLucideIcons() {
  const used = new Set();
  const skip = new Set(['node_modules', 'dist', '.git', '.cache']);
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx|mjs|js)$/.test(entry.name)) {
        const text = fs.readFileSync(full, 'utf8');
        if (!text.includes('@lucide/angular')) continue;
        for (const match of text.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]@lucide\/angular['"]/g)) {
          for (const spec of match[1].split(',')) {
            const trimmed = spec.trim();
            if (!trimmed || /^type\s+/.test(trimmed)) continue;
            const name = trimmed.split(/\s+as\s+/)[0].trim();
            if (name) used.add(name);
          }
        }
      }
    }
  }
  for (const dir of ['packages', 'components', 'styles']) {
    walk(path.join(repoRoot, dir));
  }
  return used;
}

/**
 * Removes unused `var Lucide<Icon> = class ...` declarations from `@lucide/angular`'s
 * single 12 MB FESM file before running the Angular linker, keeping every helper and
 * every icon class actually imported by the workspace intact (real declarations, no stand-ins).
 */
function pruneLucideAngular(code, used) {
  if (used.has('icons')) return code;

  const classMatches = [...code.matchAll(/^var (Lucide\w+) = class /gm)];
  const firstIconIdx = classMatches.findIndex((m) => m[1] !== 'LucideIconBase');
  const exportMapStart = code.indexOf('var lucide_angular_exports = ');
  if (firstIconIdx < 0 || exportMapStart < 0) return code;

  const keptBlocks = [];
  const keptIconNames = [];
  for (let i = firstIconIdx; i < classMatches.length; i++) {
    const m = classMatches[i];
    const start = m.index;
    if (start >= exportMapStart) break;
    const next = classMatches[i + 1];
    const end = next && next.index < exportMapStart ? next.index : exportMapStart;
    if (used.has(m[1])) {
      keptBlocks.push(code.slice(start, end));
      keptIconNames.push(m[1]);
    }
  }

  const head = code.slice(0, classMatches[firstIconIdx].index);
  let tail = code.slice(exportMapStart);

  // Prune `lucide_angular_exports` object to only kept icons
  const exportMapEnd = tail.indexOf('});');
  if (exportMapEnd >= 0) {
    const entries = keptIconNames.map((name) => `\t${name}: () => ${name}`).join(',\n');
    tail = `var lucide_angular_exports = /* @__PURE__ */ __exportAll({\n${entries}\n});` + tail.slice(exportMapEnd + 3);
  }

  // Prune final `export { ... }` to helpers + kept icons
  const nonIconExports = [
    'LUCIDE_CONFIG',
    'LUCIDE_ICONS',
    'LucideDynamicIcon',
    'icons',
    'isLucideIconComponent',
    'isLucideIconData',
    'lucideDefaultConfig',
    'lucideIconTemplate',
    'lucideLegacyIcon',
    'lucideLegacyIconMap',
    'provideLucideConfig',
    'provideLucideIcons',
  ];
  const exportStmtIdx = tail.lastIndexOf('export {');
  if (exportStmtIdx >= 0) {
    const allExports = [...nonIconExports, ...keptIconNames].sort();
    const renamed = allExports.map((n) => (n === 'icons' ? 'lucide_angular_exports as icons' : n));
    tail = tail.slice(0, exportStmtIdx) + `export { ${renamed.join(', ')} };\n`;
  }

  return head + keptBlocks.join('') + tail;
}

let linkerPromise;
function getLinker() {
  if (!linkerPromise) {
    linkerPromise = (async () => {
      const compilerCliPkg = req.resolve('@angular/compiler-cli/package.json', { paths: [repoRoot] });
      const compilerCliDir = path.dirname(compilerCliPkg);
      const babel = req(req.resolve('@babel/core', { paths: [compilerCliDir] }));
      const { createEs2015LinkerPlugin } = await import(
        pathToFileURL(req.resolve('@angular/compiler-cli/linker/babel', { paths: [repoRoot] })).href
      );
      const { NodeJSFileSystem } = await import(
        pathToFileURL(req.resolve('@angular/compiler-cli', { paths: [repoRoot] })).href
      );
      const version = JSON.parse(fs.readFileSync(compilerCliPkg, 'utf8')).version;
      const plugin = createEs2015LinkerPlugin({
        fileSystem: new NodeJSFileSystem(),
        logger: { level: 0, debug() {}, info() {}, warn() {}, error() {} },
        linkerJitMode: false,
      });
      return { babel, plugin, version };
    })();
  }
  return linkerPromise;
}

/**
 * Vite plugin that links Angular partial declarations (`ɵɵngDeclare*`) ahead of time using
 * `@angular/compiler-cli/linker/babel`, matching what the Angular CLI does for real apps.
 * Results are cached on disk under `packages/conformance/node_modules/.cache/angular-linker`.
 */
export function angularLinkerPlugin() {
  const usedLucide = collectUsedLucideIcons();
  const usedKey = [...usedLucide].sort().join(',');

  return {
    name: 'monok-angular-linker',
    enforce: 'pre',
    async transform(code, id) {
      const cleanId = id.split('?')[0];
      if (!/\.(m|c)?js$/.test(cleanId)) return null;
      if (!/ɵɵngDeclare[A-Za-z]+\s*\(/.test(code)) return null;

      const isLucide = /lucide-angular\.mjs$/.test(cleanId);
      const { babel, plugin, version } = await getLinker();

      const hash = crypto
        .createHash('sha256')
        .update(version)
        .update('\0')
        .update(isLucide ? usedKey : '')
        .update('\0')
        .update(code)
        .digest('hex')
        .slice(0, 32);
      const cacheFile = path.join(cacheDir, `${hash}.mjs`);
      if (fs.existsSync(cacheFile)) {
        return { code: fs.readFileSync(cacheFile, 'utf8'), map: { mappings: '' } };
      }

      const input = isLucide ? pruneLucideAngular(code, usedLucide) : code;
      const result = await babel.transformAsync(input, {
        filename: cleanId,
        plugins: [plugin],
        compact: false,
        configFile: false,
        babelrc: false,
      });
      if (!result?.code) return null;

      fs.mkdirSync(cacheDir, { recursive: true });
      fs.writeFileSync(cacheFile, result.code, 'utf8');
      return { code: result.code, map: { mappings: '' } };
    },
  };
}
