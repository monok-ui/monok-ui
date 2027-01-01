import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CheckResult, Diagnostic } from './verify-agent-notes.js';

function collectWorkDirs(rootDir: string): string[] {
  const dirs: string[] = [];
  for (const container of ['styles', 'components'] as const) {
    const base = path.join(rootDir, container);
    if (!fs.existsSync(base)) continue;
    for (const entry of fs.readdirSync(base, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(base, entry.name);
      const hasPkg = fs.existsSync(path.join(dir, 'package.json'));
      const hasManifest = fs.existsSync(path.join(dir, 'manifest.json'));
      if (hasPkg && hasManifest) dirs.push(`${container}/${entry.name}`);
    }
  }
  return dirs;
}

/**
 * Gate 7: Enforces Monok UI cross-framework runtime safety invariants across
 * `styles/`, `components/`, `packages/adapters`, and `packages/core`:
 *  1. Every React `.tsx` module starts with `'use client';` (Next.js RSC safety)
 *  2. Adapter/work files handling `Enter`/`Escape` key events reference `isImeComposing`
 *  3. Core machines allocating arrays inside `project` / `projectSnapshot` use `cachedKey` memoization
 *  4. React/Vue/Angular inline styles avoid physical left/right directional properties (RTL safety)
 */
export function runVerifyAdapterInvariants(rootDir: string = process.cwd()): CheckResult {
  const diagnostics: Diagnostic[] = [];
  let checkedCount = 0;

  const workDirs = collectWorkDirs(rootDir);
  const reactDirs = [
    'packages/adapters/src/react',
    ...workDirs.map((d) => `${d}/src/react`),
  ];
  const webDirs = [
    'packages/adapters/src/react',
    'packages/adapters/src/vue',
    'packages/adapters/src/angular',
    ...workDirs.flatMap((d) => [`${d}/src/react`, `${d}/src/vue`, `${d}/src/angular`]),
  ];

  // 1. React 'use client' check
  for (const rel of reactDirs) {
    const reactDir = path.join(rootDir, rel);
    if (!fs.existsSync(reactDir)) continue;
    for (const file of fs.readdirSync(reactDir).sort()) {
      if (!file.endsWith('.tsx')) continue;
      checkedCount += 1;
      const firstLine = fs.readFileSync(path.join(reactDir, file), 'utf8').split(/\r?\n/)[0] ?? '';
      if (!firstLine.includes("'use client'") && !firstLine.includes('"use client"')) {
        diagnostics.push({
          file: `${rel}/${file}`,
          line: 1,
          message: "Missing 'use client'; directive on React client module",
        });
      }
    }
  }

  // 2. IME guard check on Enter/Escape handlers
  for (const rel of webDirs) {
    const fullDir = path.join(rootDir, rel);
    if (!fs.existsSync(fullDir)) continue;
    for (const file of fs.readdirSync(fullDir).sort()) {
      if (!/\.(ts|tsx)$/.test(file)) continue;
      const text = fs.readFileSync(path.join(fullDir, file), 'utf8');
      if (/key\s*===\s*['"](?:Enter|Escape)['"]/.test(text)) {
        checkedCount += 1;
        if (!/isImeComposing/.test(text)) {
          diagnostics.push({
            file: `${rel}/${file}`,
            message: 'Handles Enter/Escape keydown without importing/calling isImeComposing',
          });
        }
      }
    }
  }

  // 3. Core machine array memoization check
  const machinesDir = path.join(rootDir, 'packages', 'core', 'src', 'machines');
  if (fs.existsSync(machinesDir)) {
    for (const file of fs.readdirSync(machinesDir).sort()) {
      if (!file.endsWith('.ts')) continue;
      checkedCount += 1;
      const text = fs.readFileSync(path.join(machinesDir, file), 'utf8');
      const named = text.match(/const project[\s\S]*?(?=\n\s*return createStoreMachine)/);
      const inline = text.match(/projectSnapshot[\s\S]{0,1200}/);
      const namedBlock = named ? named[0] : '';
      const inlineBlock = inline ? (inline[0].split(/\breduce\s*\(/)[0] ?? '') : '';

      const allocRe = /(Array\.from\(|\.filter\(|\.map\(|\.slice\()/;
      const helperCallRe = /\b((?:build|filter|compute|derive)[A-Z]\w*)\(/g;
      const hasMemo = /cachedKey/.test(text) || /last[A-Z]\w*Key/.test(text);
      const callsArrayHelper = (block: string): boolean => {
        if (!block) return false;
        const names = [...block.matchAll(helperCallRe)].map((m) => m[1]!);
        for (const fnName of names) {
          const defMatch = text.match(new RegExp(`function\\s+${fnName}\\b[\\s\\S]{0,1400}`));
          if (defMatch && allocRe.test(defMatch[0])) return true;
        }
        return false;
      };
      if (
        ((allocRe.test(namedBlock) || callsArrayHelper(namedBlock)) && !hasMemo) ||
        ((allocRe.test(inlineBlock) || callsArrayHelper(inlineBlock)) && !hasMemo)
      ) {
        diagnostics.push({
          file: `packages/core/src/machines/${file}`,
          message: 'Allocates derived array inside project/projectSnapshot without cachedKey memoization',
        });
      }
    }
  }

  // 4. Web inline RTL logical property check
  const physicalInlineRe = /\b(?:paddingLeft|paddingRight|marginLeft|marginRight|borderLeft|borderRight)\s*:|textAlign\s*:\s*['"](?:left|right)['"]/;
  for (const rel of webDirs) {
    const fullDir = path.join(rootDir, rel);
    if (!fs.existsSync(fullDir)) continue;
    for (const file of fs.readdirSync(fullDir).sort()) {
      if (!/\.(ts|tsx)$/.test(file)) continue;
      checkedCount += 1;
      const text = fs.readFileSync(path.join(fullDir, file), 'utf8');
      if (physicalInlineRe.test(text)) {
        diagnostics.push({
          file: `${rel}/${file}`,
          message: 'Contains physical inline directional style (use paddingInline/marginInlineStart/textAlign start|end)',
        });
      }
    }
  }

  return {
    name: 'verify-adapter-invariants',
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
  const res = runVerifyAdapterInvariants(process.cwd());
  if (!res.passed) {
    console.error(`[FAIL] ${res.name}: ${res.diagnostics.length} issue(s) (${res.checkedCount} checked)`);
    for (const d of res.diagnostics) console.error(`  - ${d.file}: ${d.message}`);
    process.exit(1);
  }
  console.log(`[PASS] ${res.name}: verified ${res.checkedCount} adapter/core safety invariant(s).`);
}
