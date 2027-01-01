import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CheckDiagnostic, CheckResult } from './verify-agent-notes.js';

/**
 * The documents that exist, and how many words each may have. docs/AGENTS.md says what each one owns.
 * Shorten a file or move text to its owner before you raise a limit.
 */
export const DOCUMENT_LIMITS: Record<string, number> = {
  'AGENTS.md': 1400,
  '.agents/notes/README.md': 700,
  'docs/AGENTS.md': 550,
  'docs/ARCHITECTURE.md': 800,
  'docs/AUTHORING_WORKS.md': 900,
  'docs/DEFENSIVE_PATTERNS.md': 2000,
  'docs/INTEGRATION.md': 800,
  'docs/KNOWN_ISSUES.md': 1000,
  'docs/NATIVE_ARCHITECTURE.md': 900,
  'docs/TESTING.md': 700,
};

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export function runVerifyDocs(rootDir: string = process.cwd(), limits: Record<string, number> = DOCUMENT_LIMITS): CheckResult {
  const diagnostics: CheckDiagnostic[] = [];
  for (const [file, limit] of Object.entries(limits)) {
    const full = path.join(rootDir, file);
    if (!fs.existsSync(full)) {
      diagnostics.push({ file, message: 'This document is on the list in scripts/verify-docs.ts but does not exist.' });
      continue;
    }
    const words = countWords(fs.readFileSync(full, 'utf8'));
    if (words > limit) {
      diagnostics.push({ file, message: `${words} words, the limit is ${limit}. Move text to its owner or shorten it, see docs/AGENTS.md.` });
    }
  }

  const docsDir = path.join(rootDir, 'docs');
  const found = fs.existsSync(docsDir) ? fs.readdirSync(docsDir, { recursive: true, withFileTypes: true }) : [];
  for (const entry of found) {
    if (!entry.isFile()) continue;
    const file = path.relative(rootDir, path.join(entry.parentPath, entry.name)).replace(/\\/g, '/');
    if (!(file in limits)) {
      diagnostics.push({ file, message: 'Not on the list of documents. Extend an existing one, see docs/AGENTS.md.' });
    }
  }

  return { name: 'verify-docs', passed: diagnostics.length === 0, checkedCount: Object.keys(limits).length, diagnostics };
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const result = runVerifyDocs(process.cwd());
  console.log(`[${result.passed ? 'PASS' : 'FAIL'}] ${result.name}: ${result.checkedCount} document(s), ${result.diagnostics.length} issue(s).`);
  for (const d of result.diagnostics) console.error(`  - ${d.file}: ${d.message}`);
  process.exit(result.passed ? 0 : 1);
}
