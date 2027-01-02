import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { validateWorkManifest } from '../../registry-schema/src/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

const STYLES = {
  'cozy-island': { components: 43, entries: 43, native: false, firstRule: '.mk-island' },
  'liquid-glass': { components: 23, entries: 23, native: false, firstRule: '.mk-glass' },
  // 62 react + 62 vue + 62 angular + 61 react-native (hover-card web-only)
  'sculpted-solid': { components: 62, entries: 247, native: true, firstRule: '@layer monok.tokens' },
} as const;

describe('independent style works', () => {
  for (const folder of ['cozy-island', 'liquid-glass', 'sculpted-solid'] as const) {
    const expected = STYLES[folder];
    describe(folder, () => {
      const workDir = path.join(ROOT, 'styles', folder);
      const manifestRaw = JSON.parse(fs.readFileSync(path.join(workDir, 'manifest.json'), 'utf8'));
      const pkg = JSON.parse(fs.readFileSync(path.join(workDir, 'package.json'), 'utf8')) as {
        name: string;
        sideEffects?: string[];
        peerDependencies?: Record<string, string>;
        peerDependenciesMeta?: Record<string, { optional?: boolean }>;
        dependencies?: Record<string, string>;
        exports: Record<string, unknown>;
      };

      it(`passes WorkManifest v2 validation with ${expected.components} components`, () => {
        const res = validateWorkManifest(manifestRaw);
        expect(res.errors).toEqual([]);
        expect(res.ok).toBe(true);
        if (res.ok) {
          expect(res.value.kind).toBe('style');
          expect(res.value.components).toHaveLength(expected.components);
        }
      });

      it('keeps frameworks and react-native-svg as optional peer dependencies', () => {
        expect(pkg.dependencies?.['react-native-svg']).toBeUndefined();
        expect(pkg.peerDependencies?.['react-native-svg'] !== undefined).toBe(expected.native);
        for (const name of Object.keys(pkg.peerDependencies ?? {})) {
          expect(pkg.peerDependenciesMeta?.[name]?.optional, name).toBe(true);
        }
        expect(pkg.sideEffects).toContain('**/*.css');
      });

      it('builds dist/styles.css with tokens first and zero data-scope/data-part CSS selectors', () => {
        const stylesCss = fs.readFileSync(path.join(workDir, 'dist/styles.css'), 'utf8');
        expect(stylesCss.slice(0, stylesCss.indexOf('{'))).toContain(expected.firstRule);
        expect(stylesCss).not.toMatch(/\[data-(?:scope|part)=/);
      });

      it('builds a subpath JS and d.ts entry for every component on every platform named in manifest.json', () => {
        const res = validateWorkManifest(manifestRaw);
        expect(res.ok).toBe(true);
        if (!res.ok) return;

        let checked = 0;
        const missing: string[] = [];
        for (const comp of res.value.components) {
          for (const [platform, imp] of Object.entries(comp.imports)) {
            if (!imp) continue;
            const rel = imp.subpath.replace(/^\.\//, '');
            const jsPath = path.join(workDir, 'dist', `${rel}.js`);
            const dtsPath = path.join(workDir, 'dist', `${rel}.d.ts`);
            if (!fs.existsSync(jsPath)) {
              missing.push(`${comp.name}/${platform}: missing ${jsPath}`);
              continue;
            }
            if (!fs.existsSync(dtsPath)) {
              missing.push(`${comp.name}/${platform}: missing ${dtsPath}`);
              continue;
            }
            const js = fs.readFileSync(jsPath, 'utf8');
            if (!new RegExp(`\\b${imp.export}\\b`).test(js)) {
              missing.push(`${comp.name}/${platform}: ${jsPath} does not export "${imp.export}"`);
            }
            checked += 1;
          }
        }
        expect(missing).toEqual([]);
        expect(checked).toBe(expected.entries);
      });
    });
  }
});
