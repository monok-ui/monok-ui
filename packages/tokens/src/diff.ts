import type { ColorMode, DesignPackModeTokens, DesignPackTokenDefinition } from './compiler.js';

export type TokenCategory = 'colors' | 'radii' | 'spacing' | 'typography.sizes' | 'elevations' | 'motion';

export interface TokenDiffResult {
  baseDesignId: string;
  targetDesignId: string;
  basePreset: string;
  targetPreset: string;
  mode: ColorMode;
  onlyInBase: Array<{ category: TokenCategory; key: string }>;
  onlyInTarget: Array<{ category: TokenCategory; key: string }>;
  sharedKeyCount: number;
  changedValues: Array<{ category: TokenCategory; key: string; baseValue: string; targetValue: string }>;
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const rec = value as Record<string, unknown>;
  const keys = Object.keys(rec).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(rec[k])}`).join(',')}}`;
}

function categoryEntries(tokens: DesignPackModeTokens): Array<[TokenCategory, Record<string, unknown>]> {
  return [
    ['colors', tokens.colors],
    ['radii', tokens.radii],
    ['spacing', tokens.spacing],
    ['typography.sizes', tokens.typography.sizes],
    ['elevations', tokens.elevations],
    ['motion', tokens.motion],
  ];
}

/**
 * Pure zero-DOM token parity & delta comparator for any two open Design Packs.
 * Helps marketplace authors verify semantic token completeness when porting a component
 * across design languages (e.g. Sculpted Solid -> Editorial / Liquid Glass) without
 * enumerating closed design-language unions.
 */
export function diffDesignPackTokens(
  basePack: DesignPackTokenDefinition,
  targetPack: DesignPackTokenDefinition,
  options: { basePreset?: string; targetPreset?: string; mode?: ColorMode } = {}
): TokenDiffResult {
  const mode: ColorMode = options.mode ?? 'light';
  const basePreset = options.basePreset ?? basePack.defaultPreset;
  const targetPreset = options.targetPreset ?? targetPack.defaultPreset;

  const baseTokens = basePack.presets[basePreset]?.[mode];
  const targetTokens = targetPack.presets[targetPreset]?.[mode];
  if (!baseTokens) {
    throw new Error(`Missing preset/mode "${basePreset}/${mode}" in design pack "${basePack.designId}".`);
  }
  if (!targetTokens) {
    throw new Error(`Missing preset/mode "${targetPreset}/${mode}" in design pack "${targetPack.designId}".`);
  }

  const onlyInBase: TokenDiffResult['onlyInBase'] = [];
  const onlyInTarget: TokenDiffResult['onlyInTarget'] = [];
  const changedValues: TokenDiffResult['changedValues'] = [];
  let sharedKeyCount = 0;

  const baseCats = new Map(categoryEntries(baseTokens));
  const targetCats = new Map(categoryEntries(targetTokens));

  for (const [category, baseMap] of baseCats) {
    const targetMap = targetCats.get(category) ?? {};
    const keys = new Set([...Object.keys(baseMap), ...Object.keys(targetMap)]);
    for (const key of [...keys].sort()) {
      const hasBase = Object.prototype.hasOwnProperty.call(baseMap, key);
      const hasTarget = Object.prototype.hasOwnProperty.call(targetMap, key);
      if (hasBase && !hasTarget) {
        onlyInBase.push({ category, key });
      } else if (!hasBase && hasTarget) {
        onlyInTarget.push({ category, key });
      } else {
        sharedKeyCount += 1;
        const bSer = stableStringify(baseMap[key]);
        const tSer = stableStringify(targetMap[key]);
        if (bSer !== tSer) {
          changedValues.push({ category, key, baseValue: bSer, targetValue: tSer });
        }
      }
    }
  }

  return {
    baseDesignId: basePack.designId,
    targetDesignId: targetPack.designId,
    basePreset,
    targetPreset,
    mode,
    onlyInBase,
    onlyInTarget,
    sharedKeyCount,
    changedValues,
  };
}

export function formatTokenDiffReport(diff: TokenDiffResult): string {
  return [
    `Token diff: ${diff.baseDesignId}/${diff.basePreset} vs ${diff.targetDesignId}/${diff.targetPreset} (${diff.mode})`,
    `  Shared keys: ${diff.sharedKeyCount}`,
    `  Changed values: ${diff.changedValues.length}`,
    `  Only in ${diff.baseDesignId}: ${diff.onlyInBase.length}`,
    `  Only in ${diff.targetDesignId}: ${diff.onlyInTarget.length}`,
  ].join('\n');
}
