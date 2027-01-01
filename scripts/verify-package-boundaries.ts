import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CheckDiagnostic, CheckResult } from './verify-agent-notes.js';

const FORBIDDEN_CORE_GLOBALS = ['window', 'document', 'HTMLElement'] as const;
const FORBIDDEN_CORE_IMPORT_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: '@monok-ui/dom', regex: /^@monok-ui\/dom(\/|$)/ },
  { label: '@monok-ui/tokens', regex: /^@monok-ui\/tokens(\/|$)/ },
  { label: 'react', regex: /^react(\/|$)/ },
  { label: 'react-dom', regex: /^react-dom(\/|$)/ },
  { label: 'vue', regex: /^vue(\/|$)/ },
  { label: '@angular/*', regex: /^@angular\// },
  { label: 'react-native', regex: /^react-native(\/|$)/ },
  { label: 'design-pack', regex: /(^|\/)design-packs\/|^@monok-ui\/design-pack-|^@monok\// },
];

const CLOSED_DESIGN_UNION_NAMES = [
  'ThemePresetName',
  'DesignLanguageName',
  'DesignPackName',
  'DesignPackId',
  'PresetName',
];

function collectTsFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(full));
    } else if (entry.isFile() && /\.(ts|tsx|mts|cts)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
      results.push(full);
    }
  }
  return results.sort();
}

function stripCommentsPreserveLines(source: string): string {
  // Replace block comments while keeping newlines for accurate line numbers
  let result = source.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '));
  // Replace single-line comments
  result = result.replace(/\/\/[^\n]*/g, (match) => ' '.repeat(match.length));
  return result;
}

function stripStringLiterals(line: string): string {
  return line
    .replace(/'(?:\\.|[^'\\])*'/g, (m) => `'${' '.repeat(Math.max(0, m.length - 2))}'`)
    .replace(/"(?:\\.|[^"\\])*"/g, (m) => `"${' '.repeat(Math.max(0, m.length - 2))}"`)
    .replace(/`(?:\\.|[^`\\])*`/g, (m) => `\`${' '.repeat(Math.max(0, m.length - 2))}\``);
}

interface PackageJsonShape {
  name?: string;
  sideEffects?: boolean | string[];
  exports?: Record<string, unknown> | string;
  style?: string;
  files?: string[];
}

function flattenExportKeysAndValues(exportsField: unknown): string[] {
  const results: string[] = [];
  if (typeof exportsField === 'string') {
    results.push(exportsField);
  } else if (exportsField && typeof exportsField === 'object') {
    for (const [k, v] of Object.entries(exportsField)) {
      results.push(k);
      results.push(...flattenExportKeysAndValues(v));
    }
  }
  return results;
}

function hasFileWithExt(dir: string, exts: string[]): boolean {
  if (!fs.existsSync(dir)) return false;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (hasFileWithExt(full, exts)) return true;
    } else if (entry.isFile() && exts.some((e) => entry.name.endsWith(e))) {
      return true;
    }
  }
  return false;
}

export function runVerifyPackageBoundaries(rootDir: string = process.cwd()): CheckResult {
  const diagnostics: CheckDiagnostic[] = [];
  let checkedCount = 0;

  // 1. Check packages/core/tsconfig.json compilerOptions.lib contains ONLY ES2022
  const coreTsconfigPath = path.join(rootDir, 'packages', 'core', 'tsconfig.json');
  if (fs.existsSync(coreTsconfigPath)) {
    checkedCount++;
    const rel = path.relative(rootDir, coreTsconfigPath).replace(/\\/g, '/');
    try {
      const parsed = JSON.parse(fs.readFileSync(coreTsconfigPath, 'utf8')) as {
        compilerOptions?: { lib?: unknown };
      };
      const lib = parsed.compilerOptions?.lib;
      if (!Array.isArray(lib) || lib.length !== 1 || lib[0] !== 'ES2022') {
        diagnostics.push({
          file: rel,
          message: `packages/core/tsconfig.json compilerOptions.lib must be strictly ["ES2022"], got ${JSON.stringify(lib)}.`,
        });
      }
    } catch (err) {
      diagnostics.push({
        file: rel,
        message: `Failed to parse JSON: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  } else {
    diagnostics.push({
      file: 'packages/core/tsconfig.json',
      message: 'Missing packages/core/tsconfig.json.',
    });
  }

  // 2. Scan packages/core/src/**/*.ts for DOM globals & forbidden imports
  const coreSrcFiles = collectTsFiles(path.join(rootDir, 'packages', 'core', 'src'));
  for (const filePath of coreSrcFiles) {
    checkedCount++;
    const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const raw = fs.readFileSync(filePath, 'utf8');
    const stripped = stripCommentsPreserveLines(raw);
    const lines = stripped.split(/\r?\n/);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? '';
      const codeOnly = stripStringLiterals(line);

      // Check DOM globals (ignore property access like foo.document)
      for (const globalName of FORBIDDEN_CORE_GLOBALS) {
        const regex = new RegExp(`(?<!\\.)\\b${globalName}\\b`);
        if (regex.test(codeOnly)) {
          diagnostics.push({
            file: rel,
            line: i + 1,
            message: `Forbidden DOM global reference "${globalName}" in zero-DOM @monok-ui/core.`,
          });
        }
      }

      // Check import/export from statements
      const importMatch = line.match(/(?:import|export)\s+(?:[^'"]*from\s+)?['"]([^'"]+)['"]/) ??
        line.match(/import\(\s*['"]([^'"]+)['"]\s*\)/);
      if (importMatch && importMatch[1]) {
        const specifier = importMatch[1];
        for (const forbidden of FORBIDDEN_CORE_IMPORT_PATTERNS) {
          if (forbidden.regex.test(specifier)) {
            diagnostics.push({
              file: rel,
              line: i + 1,
              message: `Forbidden import "${specifier}" (${forbidden.label}) in @monok-ui/core.`,
            });
          }
        }
      }
    }
  }

  // 3. Check packages/core/src/** and packages/tokens/src/** for closed design-language/preset unions
  const unionScanDirs = [
    path.join(rootDir, 'packages', 'core', 'src'),
    path.join(rootDir, 'packages', 'tokens', 'src'),
  ];
  for (const dir of unionScanDirs) {
    for (const filePath of collectTsFiles(dir)) {
      checkedCount++;
      const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
      const raw = fs.readFileSync(filePath, 'utf8');
      const stripped = stripCommentsPreserveLines(raw);
      const lines = stripped.split(/\r?\n/);

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i] ?? '';
        for (const unionName of CLOSED_DESIGN_UNION_NAMES) {
          const declRegex = new RegExp(`\\b(export\\s+)?(type|enum)\\s+${unionName}\\b`);
          if (declRegex.test(line)) {
            diagnostics.push({
              file: rel,
              line: i + 1,
              message: `Closed design-language/preset union "${unionName}" is forbidden in core/tokens packages (inward dependency flow invariant).`,
            });
          }
        }
      }
    }
  }

  // 4. Check sideEffects in packages/*, components/*, styles/*, and design-packs/*
  const pkgContainers = [
    path.join(rootDir, 'packages'),
    path.join(rootDir, 'components'),
    path.join(rootDir, 'styles'),
    path.join(rootDir, 'design-packs'),
  ];
  for (const container of pkgContainers) {
    if (!fs.existsSync(container)) continue;
    for (const entry of fs.readdirSync(container, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const pkgDir = path.join(container, entry.name);
      const pkgJsonPath = path.join(pkgDir, 'package.json');
      if (!fs.existsSync(pkgJsonPath)) continue;

      checkedCount++;
      const rel = path.relative(rootDir, pkgJsonPath).replace(/\\/g, '/');
      let pkg: PackageJsonShape;
      try {
        pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8')) as PackageJsonShape;
      } catch (err) {
        diagnostics.push({
          file: rel,
          message: `Invalid JSON in package.json: ${err instanceof Error ? err.message : String(err)}`,
        });
        continue;
      }

      const exportStrings = flattenExportKeysAndValues(pkg.exports);
      if (pkg.style) exportStrings.push(pkg.style);

      const exportsCss =
        exportStrings.some((s) => s.includes('.css')) || hasFileWithExt(path.join(pkgDir, 'src'), ['.css']) || hasFileWithExt(path.join(pkgDir, 'dist'), ['.css']);
      const exportsWxss =
        exportStrings.some((s) => s.includes('.wxss')) || hasFileWithExt(path.join(pkgDir, 'src'), ['.wxss']) || hasFileWithExt(path.join(pkgDir, 'dist'), ['.wxss']);
      const exportsRegister = exportStrings.some((s) => /(^|\/)register(\.[cm]?js)?$/.test(s));

      if (!exportsCss && !exportsWxss && !exportsRegister) continue;

      if (pkg.sideEffects === false) {
        diagnostics.push({
          file: rel,
          message: `Package exports CSS/WXSS or WC /register entrypoint and must NOT set "sideEffects": false.`,
        });
        continue;
      }

      if (Array.isArray(pkg.sideEffects)) {
        const patterns = pkg.sideEffects;
        if (exportsCss && !patterns.some((p) => p.includes('.css'))) {
          diagnostics.push({
            file: rel,
            message: `Package exports CSS files; "sideEffects" array must retain "**/*.css" (or explicit CSS paths).`,
          });
        }
        if (exportsWxss && !patterns.some((p) => p.includes('.wxss'))) {
          diagnostics.push({
            file: rel,
            message: `Package exports WXSS files; "sideEffects" array must retain "**/*.wxss" (or explicit WXSS paths).`,
          });
        }
        if (exportsRegister && !patterns.some((p) => p.includes('register'))) {
          diagnostics.push({
            file: rel,
            message: `Package exports WC /register entrypoint; "sideEffects" array must retain register entrypoints.`,
          });
        }
      }
    }
  }

  return {
    name: 'verify-package-boundaries',
    passed: diagnostics.length === 0,
    checkedCount,
    diagnostics,
  };
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const result = runVerifyPackageBoundaries(process.cwd());
  if (result.passed) {
    console.log(`[PASS] ${result.name}: verified ${result.checkedCount} boundary target(s).`);
    process.exit(0);
  } else {
    console.error(`[FAIL] ${result.name}: ${result.diagnostics.length} violation(s) found:`);
    for (const d of result.diagnostics) {
      const loc = d.line ? `${d.file}:${d.line}` : d.file;
      console.error(`  - ${loc}: ${d.message}`);
    }
    process.exit(1);
  }
}
