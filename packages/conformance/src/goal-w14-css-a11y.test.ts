import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..', '..');
const solidDistDir = path.join(repoRoot, 'styles', 'sculpted-solid', 'dist');
const glassDistDir = path.join(repoRoot, 'styles', 'liquid-glass', 'dist');

describe('Style CSS RTL logical properties, forced-colors HCM & optical fallbacks', () => {
  it('ships zero backdrop-filter across all compiled Sculpted Solid stylesheets', () => {
    const cssFiles = fs.readdirSync(solidDistDir).filter((f) => f.endsWith('.css'));
    expect(cssFiles.length).toBeGreaterThanOrEqual(22);

    for (const file of cssFiles) {
      const css = fs.readFileSync(path.join(solidDistDir, file), 'utf8');
      expect(css, `${file} must remain zero-blur`).not.toMatch(/backdrop-filter\s*:/i);
    }
  });

  it('uses logical directional properties instead of physical margin/padding/border left/right', () => {
    const forbiddenPhysical = /\b(margin-left|margin-right|padding-left|padding-right|border-left|border-right)\s*:/i;
    for (const distDir of [solidDistDir, glassDistDir]) {
      const cssFiles = fs.readdirSync(distDir).filter((f) => f.endsWith('.css') && f !== 'tokens.css');
      for (const file of cssFiles) {
        const css = fs.readFileSync(path.join(distDir, file), 'utf8');
        expect(css, `${path.basename(path.dirname(distDir))}/${file} contains physical directional CSS`).not.toMatch(forbiddenPhysical);
      }
    }
  });

  it('includes forced-colors rules and Liquid Glass optical fallbacks', () => {
    const solidCss = fs.readFileSync(path.join(solidDistDir, 'styles.css'), 'utf8');
    expect(solidCss).toContain('@media (forced-colors: active)');
    expect(solidCss).toContain('color-scheme: light');
    expect(solidCss).toContain('color-scheme: dark');
    expect(solidCss).not.toContain(': undefined;');

    const glassCss = fs.readFileSync(path.join(glassDistDir, 'styles.css'), 'utf8');
    expect(glassCss).toContain('@media (forced-colors: active)');
    expect(glassCss).toContain('backdrop-filter: none');
    expect(glassCss).toMatch(/@supports not \(\(backdrop-filter: blur\(1px\)\)/);
    expect(glassCss).not.toContain(':dir(rtl)');
  });
});
