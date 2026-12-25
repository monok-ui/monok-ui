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
 * Gate 6: Verifies every manifest `files[].source` resolves on disk and every
 * declared `sha256` digest matches the exact file contents.
 */
export function runVerifyManifestHashes(rootDir: string = process.cwd()): CheckResult {
  const registryDir = path.join(rootDir, 'registry');
  const manifestsDir = path.join(registryDir, 'manifests');
  const diagnostics: Diagnostic[] = [];
  let checkedCount = 0;

  if (!fs.existsSync(manifestsDir)) {
    return {
      name: 'verify-manifest-hashes',
      passed: false,
      checkedCount: 0,
      diagnostics: [{ file: 'registry/manifests', message: 'Missing manifests directory' }],
    };
  }

  for (const file of fs.readdirSync(manifestsDir).sort()) {
    if (!file.endsWith('.json')) continue;
    const relManifest = `registry/manifests/${file}`;
    const manifest = JSON.parse(fs.readFileSync(path.join(manifestsDir, file), 'utf8')) as ManifestJson;

    for (const impl of manifest.implementations ?? []) {
      for (const entry of impl.files ?? []) {
        if (!entry.source) continue;
        checkedCount += 1;

        const inRegistry = path.join(registryDir, entry.source);
        const inRoot = path.join(rootDir, entry.source);
        const resolved = fs.existsSync(inRegistry) ? inRegistry : fs.existsSync(inRoot) ? inRoot : null;

        if (!resolved) {
          diagnostics.push({
            file: relManifest,
            message: `${impl.id ?? 'impl'}: missing source file "${entry.source}"`,
          });
          continue;
        }

        if (entry.sha256) {
          const actual = crypto.createHash('sha256').update(fs.readFileSync(resolved)).digest('hex');
          if (actual !== entry.sha256) {
            diagnostics.push({
              file: relManifest,
              message: `${impl.id ?? 'impl'}: sha256 mismatch for "${entry.source}" (expected ${entry.sha256}, actual ${actual})`,
            });
          }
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
    console.error(`[FAIL] ${res.name}: ${res.diagnostics.length} issue(s) (${res.checkedCount} checked)`);
    for (const d of res.diagnostics) console.error(`  - ${d.file}: ${d.message}`);
    process.exit(1);
  }
  console.log(`[PASS] ${res.name}: verified ${res.checkedCount} manifest file/hash entry(ies).`);
}
