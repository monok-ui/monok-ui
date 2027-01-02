import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..', '..');
const glassDistDir = path.join(repoRoot, 'styles', 'liquid-glass', 'dist');

describe('Style CSS logical properties and optical fallbacks', () => {
  it('uses logical directional properties in compiled Liquid Glass component stylesheets', () => {
    const forbiddenPhysical = /\b(margin-left|margin-right|padding-left|padding-right|border-left|border-right)\s*:/i;
    const cssFiles = fs.readdirSync(glassDistDir).filter((f) => f.endsWith('.css') && f !== 'tokens.css');
    expect(cssFiles.length).toBeGreaterThan(0);
    for (const file of cssFiles) {
      const css = fs.readFileSync(path.join(glassDistDir, file), 'utf8');
      expect(css, `liquid-glass/${file} contains physical directional CSS`).not.toMatch(forbiddenPhysical);
    }
  });

  it('includes Liquid Glass forced-colors and reduced-transparency fallbacks', () => {
    const glassCss = fs.readFileSync(path.join(glassDistDir, 'styles.css'), 'utf8');
    expect(glassCss).toContain('@media (forced-colors: active)');
    expect(glassCss).toContain('backdrop-filter: none');
    expect(glassCss).toMatch(/@supports not \(\(backdrop-filter: blur\(1px\)\)/);
    expect(glassCss).not.toContain(':dir(rtl)');
    expect(glassCss).not.toContain(': undefined;');
  });
});
