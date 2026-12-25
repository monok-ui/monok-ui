import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  diffDesignPackTokens,
  formatTokenDiffReport,
  type DesignPackTokenDefinition,
} from '@monok-ui/tokens';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..', '..');

function loadPack(name: string): DesignPackTokenDefinition {
  return JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'design-packs', name, 'tokens.json'), 'utf8')
  ) as DesignPackTokenDefinition;
}

describe('Wave 14: @monok-ui/tokens diffDesignPackTokens', () => {
  it('returns zero differences when comparing a Design Pack against itself', () => {
    const solid = loadPack('sculpted-solid');
    const diff = diffDesignPackTokens(solid, solid, { mode: 'light' });
    expect(diff.onlyInBase).toHaveLength(0);
    expect(diff.onlyInTarget).toHaveLength(0);
    expect(diff.changedValues).toHaveLength(0);
    expect(diff.sharedKeyCount).toBeGreaterThan(20);
  });

  it('compares distinct open Design Packs (Sculpted Solid vs Editorial) and formats report', () => {
    const solid = loadPack('sculpted-solid');
    const editorial = loadPack('editorial');
    const diff = diffDesignPackTokens(solid, editorial, { mode: 'dark' });
    expect(diff.baseDesignId).toBe('solid');
    expect(diff.targetDesignId).toBe('editorial');
    expect(diff.sharedKeyCount).toBeGreaterThan(0);
    expect(diff.changedValues.length).toBeGreaterThan(0);

    const report = formatTokenDiffReport(diff);
    expect(report).toContain('solid/');
    expect(report).toContain('editorial/');
    expect(report).toContain('(dark)');
  });

  it('throws cleanly when a requested preset or mode is missing', () => {
    const solid = loadPack('sculpted-solid');
    expect(() =>
      diffDesignPackTokens(solid, solid, { basePreset: 'does-not-exist' })
    ).toThrow(/Missing preset\/mode/);
  });
});
