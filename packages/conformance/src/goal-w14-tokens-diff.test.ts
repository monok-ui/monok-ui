import { describe, expect, it } from 'vitest';
import {
  diffDesignPackTokens,
  formatTokenDiffReport,
  type DesignPackModeTokens,
  type DesignPackTokenDefinition,
} from '@monok-ui/tokens';

function makePack(designId: string, canvasLight: string, extraDarkColor?: string): DesignPackTokenDefinition {
  const base = {
    radii: { button: 4, card: 8 },
    spacing: { sm: 8, md: 16 },
    typography: { fontSans: 'sans-serif', sizes: { sm: 14, md: 16 } },
    elevations: { card: 'none' },
    motion: { fast: { cssEasing: 'ease-out', durationMs: 120, rn: { damping: 20, stiffness: 200, mass: 1 } } },
  };
  const mode = (canvas: string, extra: boolean): DesignPackModeTokens => ({
    ...base,
    colors: { canvas, fgPrimary: '#111111', ...(extra ? { glow: '#33AAFF' } : {}) },
  });
  return {
    designId,
    name: designId,
    defaultPreset: 'default',
    presets: {
      default: {
        light: mode(canvasLight, false),
        dark: mode('#111111', Boolean(extraDarkColor)),
      },
    },
  };
}

describe('Wave 14: @monok-ui/tokens diffDesignPackTokens', () => {
  it('returns zero differences when comparing a Design Pack against itself', () => {
    const base = makePack('alpha', '#FAF9F6');
    const diff = diffDesignPackTokens(base, base, { mode: 'light' });
    expect(diff.onlyInBase).toHaveLength(0);
    expect(diff.onlyInTarget).toHaveLength(0);
    expect(diff.changedValues).toHaveLength(0);
    expect(diff.sharedKeyCount).toBeGreaterThan(0);
  });

  it('compares distinct Design Packs and formats report', () => {
    const base = makePack('alpha', '#FAF9F6');
    const target = makePack('beta', '#0C0B0E', 'yes');
    const diff = diffDesignPackTokens(base, target, { mode: 'dark' });
    expect(diff.baseDesignId).toBe('alpha');
    expect(diff.targetDesignId).toBe('beta');
    expect(diff.sharedKeyCount).toBeGreaterThan(0);
    expect(diff.onlyInTarget).toEqual([{ category: 'colors', key: 'glow' }]);

    const report = formatTokenDiffReport(diff);
    expect(report).toContain('alpha/');
    expect(report).toContain('beta/');
    expect(report).toContain('(dark)');
  });

  it('throws cleanly when a requested preset or mode is missing', () => {
    const base = makePack('alpha', '#FAF9F6');
    expect(() =>
      diffDesignPackTokens(base, base, { basePreset: 'does-not-exist' })
    ).toThrow(/Missing preset\/mode/);
  });
});
