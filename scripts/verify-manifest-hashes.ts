import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CheckResult, Diagnostic } from './verify-agent-notes.js';

interface ManifestFileEntry {
  source?: string;
  sha256?: string;
}

interface ManifestImpl {
  id?: string;
  files?: ManifestFileEntry[];
}

interface ManifestJson {
  id?: string;
  implementations?: ManifestImpl[];
}

/**
 * Gate 6: Verifies every source-distributed manifest entry (`native/manifest.json`)
 * resolves on disk and matches any declared SHA-256 digest.
 */
export function runVerifyManifestHashes(rootDir: string = process.cwd()): CheckResult {
  const diagnostics: Diagnostic[] = [];
  let checkedCount = 0;

  const nativeManifestPath = path.join(rootDir, 'native', 'manifest.json');
  if (!fs.existsSync(nativeManifestPath)) {
    return {
      name: 'verify-manifest-hashes',
      passed: false,
      checkedCount: 0,
      diagnostics: [{ file: 'native/manifest.json', message: 'Missing native/manifest.json' }],
    };
  }

  const manifest = JSON.parse(fs.readFileSync(nativeManifestPath, 'utf8')) as ManifestJson;
  for (const impl of manifest.implementations ?? []) {
    for (const entry of impl.files ?? []) {
      if (!entry.source) continue;
      checkedCount += 1;
      const resolved = path.join(rootDir, entry.source);
      if (!fs.existsSync(resolved)) {
        diagnostics.push({
          file: 'native/manifest.json',
          message: `${impl.id ?? 'impl'}: missing source file "${entry.source}"`,
        });
        continue;
      }
      if (entry.sha256) {
        const actual = crypto.createHash('sha256').update(fs.readFileSync(resolved)).digest('hex');
        if (actual !== entry.sha256) {
          diagnostics.push({
            file: 'native/manifest.json',
            message: `${impl.id ?? 'impl'}: sha256 mismatch for "${entry.source}"`,
          });
        }
      }
    }
  }

  return {
    name: 'verify-manifest-hashes',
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
  const res = runVerifyManifestHashes(process.cwd());
  if (!res.passed) {
    console.error(`[FAIL] ${res.name}: ${res.diagnostics.length} issue(s)`);
    for (const d of res.diagnostics) console.error(`  - ${d.file}: ${d.message}`);
    process.exit(1);
  }
  console.log(`[PASS] ${res.name}: verified ${res.checkedCount} manifest file/hash entry(ies).`);
}
