import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CheckDiagnostic, CheckResult } from './verify-agent-notes.js';

const WCAG_AA_NORMAL_TEXT = 4.5;

/**
 * Styles that keep colors below 4.5:1 because the project owner decided so. Their `SPEC.md` gives the
 * measured values. They need no `tokens.json`. Add a style only after the owner has said so.
 */
export const OWNER_EXCEPTIONS: Readonly<Record<string, string>> = {
  'liquid-glass': 'keeps the original colors of Glisse',
};

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function parseHexColor(hex: string): RgbColor | null {
  const trimmed = hex.trim();
  const shortMatch = trimmed.match(/^#([0-9a-fA-F]{3})$/);
  if (shortMatch && shortMatch[1]) {
    const h = shortMatch[1];
    return {
      r: parseInt(h[0]! + h[0]!, 16),
      g: parseInt(h[1]! + h[1]!, 16),
      b: parseInt(h[2]! + h[2]!, 16),
    };
  }
  const fullMatch = trimmed.match(/^#([0-9a-fA-F]{6})$/);
  if (fullMatch && fullMatch[1]) {
    const h = fullMatch[1];
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
    };
  }
  return null;
}

export function relativeLuminance(rgb: RgbColor): number {
  const linearize = (channel: number): number => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(rgb.r) + 0.7152 * linearize(rgb.g) + 0.0722 * linearize(rgb.b);
}

export function contrastRatio(hexA: string, hexB: string): number | null {
  const rgbA = parseHexColor(hexA);
  const rgbB = parseHexColor(hexB);
  if (!rgbA || !rgbB) return null;
  const lumA = relativeLuminance(rgbA);
  const lumB = relativeLuminance(rgbB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

interface StyleColors {
  actionBackground?: string;
  actionTop?: string;
  actionBottom?: string;
  actionForeground?: string;
  successBackground?: string;
  successForeground?: string;
  inkTop?: string;
  inkBottom?: string;
  inkForeground?: string;
}

interface StyleTokensFile {
  designId?: string;
  presets?: Record<string, Record<string, { colors?: StyleColors }>>;
}

function checkPair(
  file: string,
  contextLabel: string,
  pairName: string,
  bg: string | undefined,
  fg: string | undefined,
  required: boolean,
  diagnostics: CheckDiagnostic[],
  checkedPairs: string[]
): void {
  if (!bg && !fg) {
    if (required) {
      diagnostics.push({ file, message: `${contextLabel}: missing required color pair ${pairName}.` });
    }
    return;
  }
  if (!bg || !fg) {
    diagnostics.push({
      file,
      message: `${contextLabel}: incomplete color pair ${pairName} (bg=${String(bg)}, fg=${String(fg)}).`,
    });
    return;
  }
  const ratio = contrastRatio(bg, fg);
  if (ratio === null) {
    diagnostics.push({
      file,
      message: `${contextLabel}: non-hex color in ${pairName} (${bg} vs ${fg}); expected #RGB or #RRGGBB.`,
    });
    return;
  }
  const rounded = ratio.toFixed(2);
  checkedPairs.push(`${contextLabel} ${pairName} (${bg} / ${fg}) = ${rounded}:1`);
  if (ratio < WCAG_AA_NORMAL_TEXT) {
    diagnostics.push({
      file,
      message: `${contextLabel} ${pairName} (${bg} on ${fg}) contrast is ${rounded}:1 (< ${WCAG_AA_NORMAL_TEXT}:1 WCAG AA).`,
    });
  }
}

export function runVerifyTokenContrast(rootDir: string = process.cwd()): CheckResult & { testedPairs: string[] } {
  const diagnostics: CheckDiagnostic[] = [];
  const testedPairs: string[] = [];
  const stylesDir = path.join(rootDir, 'styles');

  if (!fs.existsSync(stylesDir)) {
    return {
      name: 'verify-token-contrast',
      passed: false,
      checkedCount: 0,
      diagnostics: [{ file: 'styles', message: 'Missing styles directory.' }],
      testedPairs,
    };
  }

  for (const entry of fs.readdirSync(stylesDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(stylesDir, entry.name);
    const hasPkg = fs.existsSync(path.join(dir, 'package.json'));
    const hasManifest = fs.existsSync(path.join(dir, 'manifest.json'));
    if (!hasPkg && !hasManifest) continue;
    if (hasPkg !== hasManifest) {
      diagnostics.push({
        file: `styles/${entry.name}`,
        message: 'Incomplete style folder: must have both package.json and manifest.json, or neither.',
      });
      continue;
    }

    if (entry.name in OWNER_EXCEPTIONS) continue;

    const tokenFile = path.join(dir, 'tokens.json');
    const rel = `styles/${entry.name}/tokens.json`;
    if (!fs.existsSync(tokenFile)) {
      diagnostics.push({ file: rel, message: `Missing tokens.json in style "${entry.name}".` });
      continue;
    }

    let parsed: StyleTokensFile;
    try {
      parsed = JSON.parse(fs.readFileSync(tokenFile, 'utf8')) as StyleTokensFile;
    } catch (err) {
      diagnostics.push({ file: rel, message: `Invalid JSON: ${err instanceof Error ? err.message : String(err)}` });
      continue;
    }

    const styleId = parsed.designId ?? entry.name;
    const presets = parsed.presets;
    if (!presets || typeof presets !== 'object' || Object.keys(presets).length === 0) {
      diagnostics.push({ file: rel, message: `Style "${styleId}" has no presets defined in tokens.json.` });
      continue;
    }

    for (const [presetName, modes] of Object.entries(presets)) {
      for (const [modeName, modeData] of Object.entries(modes)) {
        const colors = modeData?.colors;
        const ctx = `${styleId}/${presetName}/${modeName}`;
        if (!colors) {
          diagnostics.push({ file: rel, message: `${ctx}: missing "colors" object.` });
          continue;
        }
        checkPair(rel, ctx, '(actionBackground, actionForeground)', colors.actionBackground, colors.actionForeground, true, diagnostics, testedPairs);
        if (colors.actionTop !== undefined) {
          checkPair(rel, ctx, '(actionTop, actionForeground)', colors.actionTop, colors.actionForeground, false, diagnostics, testedPairs);
        }
        if (colors.actionBottom !== undefined) {
          checkPair(rel, ctx, '(actionBottom, actionForeground)', colors.actionBottom, colors.actionForeground, false, diagnostics, testedPairs);
        }
        checkPair(rel, ctx, '(successBackground, successForeground)', colors.successBackground, colors.successForeground, true, diagnostics, testedPairs);
        if (colors.inkTop !== undefined) {
          checkPair(rel, ctx, '(inkTop, inkForeground)', colors.inkTop, colors.inkForeground, false, diagnostics, testedPairs);
        }
        if (colors.inkBottom !== undefined) {
          checkPair(rel, ctx, '(inkBottom, inkForeground)', colors.inkBottom, colors.inkForeground, false, diagnostics, testedPairs);
        }
      }
    }
  }

  return {
    name: 'verify-token-contrast',
    passed: diagnostics.length === 0,
    checkedCount: testedPairs.length,
    diagnostics,
    testedPairs,
  };
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const result = runVerifyTokenContrast(process.cwd());
  if (!result.passed) {
    console.error(`[FAIL] ${result.name}: ${result.diagnostics.length} pair(s) failed WCAG AA (>= 4.5:1):`);
    for (const d of result.diagnostics) console.error(`  - ${d.file}: ${d.message}`);
    process.exit(1);
  }
  console.log(`[PASS] ${result.name}: all ${result.checkedCount} color pair(s) meet >= 4.5:1 WCAG AA.`);
  for (const [style, why] of Object.entries(OWNER_EXCEPTIONS)) console.log(`  not checked: ${style}, ${why}`);
}
