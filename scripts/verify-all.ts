import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runVerifyAgentNotes, type CheckResult } from './verify-agent-notes.js';
import { runVerifyDocs } from './verify-docs.js';
import { runVerifyMdLinks } from './verify-md-links.js';
import { runVerifyPackageBoundaries } from './verify-package-boundaries.js';
import { runVerifyTokenContrast } from './verify-token-contrast.js';
import { runVerifyRegistryExports } from './verify-registry-exports.js';
import { runVerifyManifestHashes } from './verify-manifest-hashes.js';
import { runVerifyAdapterInvariants } from './verify-adapter-invariants.js';
import { runVerifyWorks } from './verify-works.js';

export function runVerifyAll(rootDir: string = process.cwd()): { passed: boolean; results: CheckResult[] } {
  const results: CheckResult[] = [
    runVerifyAgentNotes(rootDir),
    runVerifyDocs(rootDir),
    runVerifyMdLinks(rootDir),
    runVerifyPackageBoundaries(rootDir),
    runVerifyTokenContrast(rootDir),
    runVerifyRegistryExports(rootDir),
    runVerifyManifestHashes(rootDir),
    runVerifyAdapterInvariants(rootDir),
    runVerifyWorks(rootDir),
  ];
  return {
    passed: results.every((r) => r.passed),
    results,
  };
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const { passed, results } = runVerifyAll(process.cwd());

  console.log('\nMonok UI Mechanical Verification Matrix');
  console.log('=======================================');
  for (const res of results) {
    const badge = res.passed ? 'PASS' : 'FAIL';
    const summary = res.passed
      ? `${res.checkedCount} checked`
      : `${res.diagnostics.length} issue(s) (${res.checkedCount} checked)`;
    console.log(`  [${badge}] ${res.name.padEnd(28)} ${summary}`);
    for (const w of res.warnings ?? []) {
      console.log(`         WARN: ${w}`);
    }
    if (!res.passed) {
      for (const d of res.diagnostics) {
        const loc = d.line ? `${d.file}:${d.line}` : d.file;
        console.log(`         - ${loc}: ${d.message}`);
      }
    }
  }
  console.log('=======================================');
  console.log(passed ? 'Overall: PASS' : 'Overall: FAIL');
  process.exit(passed ? 0 : 1);
}
