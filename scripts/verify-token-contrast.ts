import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CheckDiagnostic, CheckResult } from './verify-agent-notes.js';

const WCAG_AA_NORMAL_TEXT = 4.5;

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

interface DesignPackColors {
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

interface DesignPackTokensFile {
  designId?: string;
  presets?: Record<string, Record<string, { colors?: DesignPackColors }>>;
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
      diagnostics.push({
        file,
        message: `${contextLabel}: missing required color pair ${pairName}.`,
      });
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

function findDesignPackTokenFiles(rootDir: string): string[] {
  const packsDir = path.join(rootDir, 'design-packs');
  if (!fs.existsSync(packsDir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(packsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const direct = path.join(packsDir, entry.name, 'tokens.json');
    if (fs.existsSync(direct)) {
      results.push(direct);
    }
  }
  return results.sort();
}

function parseLegacyTokensFallback(filePath: string): Array<{
  label: string;
  colors: Record<string, string>;
}> {
  const source = fs.readFileSync(filePath, 'utf8');
  const blocks: Record<string, Record<string, string>> = {};

  // Match `const <name>: ThemeTokens = { ... colors: { ... } ... };`
  const themeDeclRegex = /const\s+([a-zA-Z0-9_]+)\s*:\s*ThemeTokens\s*=\s*\{([\s\S]*?)^\};/gm;
  let match: RegExpExecArray | null;
  while ((match = themeDeclRegex.exec(source)) !== null) {
    const name = match[1] ?? 'unknown';
    const body = match[2] ?? '';
    const colorsMatch = body.match(/colors\s*:\s*\{([\s\S]*?)\}/);
    if (!colorsMatch || !colorsMatch[1]) continue;

    const colorsBody = colorsMatch[1];
    const resolved: Record<string, string> = {};

    // Inherit from spread `...crispLight.colors` if present
    const spreadMatch = colorsBody.match(/\.\.\.([a-zA-Z0-9_]+)\.colors/);
    if (spreadMatch && spreadMatch[1] && blocks[spreadMatch[1]]) {
      Object.assign(resolved, blocks[spreadMatch[1]]);
    }

    const kvRegex = /([a-zA-Z0-9_]+)\s*:\s*['"]([^'"]+)['"]/g;
    let kv: RegExpExecArray | null;
    while ((kv = kvRegex.exec(colorsBody)) !== null) {
      if (kv[1] && kv[2]) {
        resolved[kv[1]] = kv[2];
      }
    }
    blocks[name] = resolved;
  }

  return Object.entries(blocks).map(([label, colors]) => ({ label, colors }));
}

export function runVerifyTokenContrast(rootDir: string = process.cwd()): CheckResult & { testedPairs: string[] } {
  const diagnostics: CheckDiagnostic[] = [];
  const warnings: string[] = [];
  const testedPairs: string[] = [];

  const tokenFiles = findDesignPackTokenFiles(rootDir);

  if (tokenFiles.length > 0) {
    for (const filePath of tokenFiles) {
      const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
      let parsed: DesignPackTokensFile;
      try {
        parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as DesignPackTokensFile;
      } catch (err) {
        diagnostics.push({
          file: rel,
          message: `Invalid JSON: ${err instanceof Error ? err.message : String(err)}`,
        });
        continue;
      }

      const designId = parsed.designId ?? path.basename(path.dirname(filePath));
      const presets = parsed.presets;
      if (!presets || typeof presets !== 'object' || Object.keys(presets).length === 0) {
        diagnostics.push({
          file: rel,
          message: `Design pack "${designId}" has no presets defined in tokens.json.`,
        });
        continue;
      }

      for (const [presetName, modes] of Object.entries(presets)) {
        for (const [modeName, modeData] of Object.entries(modes)) {
          const colors = modeData?.colors;
          const ctx = `${designId}/${presetName}/${modeName}`;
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
  } else {
    const legacyPath = path.join(rootDir, 'packages', 'tokens', 'src', 'index.ts');
    warnings.push(
      'No design-packs/*/tokens.json found yet; running fallback WCAG AA contrast audit against legacy packages/tokens/src/index.ts.'
    );
    if (fs.existsSync(legacyPath)) {
      const rel = path.relative(rootDir, legacyPath).replace(/\\/g, '/');
      const themes = parseLegacyTokensFallback(legacyPath);
      if (themes.length === 0) {
        diagnostics.push({
          file: rel,
          message: 'Fallback audit found 0 ThemeTokens definitions in packages/tokens/src/index.ts.',
        });
      }
      for (const { label, colors } of themes) {
        const actionBg = colors['actionBackground'] ?? colors['primary'];
        const actionTop = colors['actionTop'] ?? colors['primaryTop'];
        const actionBottom = colors['actionBottom'] ?? colors['primaryBottom'];
        const actionFg = colors['actionForeground'] ?? colors['primaryFg'];
        const successBg = colors['successBackground'] ?? colors['success'];
        const successFg = colors['successForeground'] ?? colors['primaryFg'];
        const inkTop = colors['inkTop'];
        const inkBottom = colors['inkBottom'];
        const inkFg = colors['inkForeground'] ?? colors['inkFg'];

        checkPair(rel, `legacy/${label}`, '(primary/actionBackground, primaryFg/actionForeground)', actionBg, actionFg, true, diagnostics, testedPairs);
        if (actionTop) {
          checkPair(rel, `legacy/${label}`, '(primaryTop/actionTop, primaryFg/actionForeground)', actionTop, actionFg, false, diagnostics, testedPairs);
        }
        if (actionBottom) {
          checkPair(rel, `legacy/${label}`, '(primaryBottom/actionBottom, primaryFg/actionForeground)', actionBottom, actionFg, false, diagnostics, testedPairs);
        }
        checkPair(rel, `legacy/${label}`, '(success/successBackground, successFg)', successBg, successFg, true, diagnostics, testedPairs);
        if (inkTop) {
          checkPair(rel, `legacy/${label}`, '(inkTop, inkFg/inkForeground)', inkTop, inkFg, false, diagnostics, testedPairs);
        }
        if (inkBottom) {
          checkPair(rel, `legacy/${label}`, '(inkBottom, inkFg/inkForeground)', inkBottom, inkFg, false, diagnostics, testedPairs);
        }
      }
    } else {
      diagnostics.push({
        file: 'design-packs/*/tokens.json',
        message: 'Neither design-packs/*/tokens.json nor packages/tokens/src/index.ts exists.',
      });
    }
  }

  return {
    name: 'verify-token-contrast',
    passed: diagnostics.length === 0,
    checkedCount: testedPairs.length,
    diagnostics,
    warnings,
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
  for (const w of result.warnings ?? []) {
    console.warn(`[WARN] ${result.name}: ${w}`);
  }
  console.log(`Tested ${result.testedPairs.length} color pair(s):`);
  for (const pair of result.testedPairs) {
    console.log(`  * ${pair}`);
  }
  if (result.passed) {
    console.log(`[PASS] ${result.name}: all ${result.checkedCount} color pair(s) meet >= 4.5:1 WCAG AA.`);
    process.exit(0);
  } else {
    console.error(`[FAIL] ${result.name}: ${result.diagnostics.length} pair(s) failed WCAG AA (>= 4.5:1):`);
    for (const d of result.diagnostics) {
      const loc = d.line ? `${d.file}:${d.line}` : d.file;
      console.error(`  - ${loc}: ${d.message}`);
    }
    process.exit(1);
  }
}
