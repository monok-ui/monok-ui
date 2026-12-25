import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CheckResult } from './verify-agent-notes.js';

interface PkgJson {
  name?: string;
  exports?: Record<string, string | { import?: string; types?: string; default?: string }>;
}

interface ManifestPkgRef {
  name: string;
  version: string;
  subpath?: string;
}

interface ManifestFile {
  id: string;
  implementations: Array<{
    id: string;
    package?: ManifestPkgRef;
  }>;
}

function collectWorkspacePackages(rootDir: string): Map<string, { dir: string; pkg: PkgJson }> {
  const map = new Map<string, { dir: string; pkg: PkgJson }>();
  const scanDirs = [
    path.join(rootDir, 'packages'),
    path.join(rootDir, 'design-packs'),
    path.join(rootDir, 'native', 'bridges'),
  ];

  for (const base of scanDirs) {
    if (!fs.existsSync(base)) continue;
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const pkgPath = path.join(base, entry.name, 'package.json');
      if (!fs.existsSync(pkgPath)) continue;
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as PkgJson;
      if (pkg.name) {
        map.set(pkg.name, { dir: path.dirname(pkgPath), pkg });
      }
    }
  }
  return map;
}

export function runVerifyRegistryExports(rootDir: string = process.cwd()): CheckResult {
  const packages = collectWorkspacePackages(rootDir);
  const manifestsDir = path.join(rootDir, 'registry', 'manifests');
  const diagnostics: Array<{ file: string; message: string }> = [];
  let checked = 0;

  if (!fs.existsSync(manifestsDir)) {
    return { name: 'verify-registry-exports', passed: true, checkedCount: 0, diagnostics };
  }

  const manifestFiles = fs.readdirSync(manifestsDir).filter((f) => f.endsWith('.manifest.json'));
  for (const file of manifestFiles) {
    const relFile = path.posix.join('registry/manifests', file);
    const manifest = JSON.parse(fs.readFileSync(path.join(manifestsDir, file), 'utf8')) as ManifestFile;

    for (const impl of manifest.implementations) {
      const ref = impl.package;
      if (!ref) continue;
      const found = packages.get(ref.name);
      if (!found) {
        diagnostics.push({ file: relFile, message: `(${impl.id}) unknown workspace package "${ref.name}"` });
        continue;
      }

      const subpath = ref.subpath ?? '.';
      const exp = found.pkg.exports?.[subpath];
      if (!exp) {
        diagnostics.push({ file: relFile, message: `(${impl.id}) package "${ref.name}" missing export "${subpath}"` });
        continue;
      }

      const importTarget = typeof exp === 'string' ? exp : (exp.import ?? exp.default ?? exp.types);
      if (!importTarget) {
        diagnostics.push({ file: relFile, message: `(${impl.id}) export "${subpath}" in "${ref.name}" has no target` });
        continue;
      }

      const absTarget = path.resolve(found.dir, importTarget);
      if (!fs.existsSync(absTarget)) {
        diagnostics.push({ file: relFile, message: `(${impl.id}) missing built artifact "${absTarget}"` });
        continue;
      }
      checked++;
    }
  }

  return {
    name: 'verify-registry-exports',
    passed: diagnostics.length === 0,
    checkedCount: checked,
    diagnostics,
  };
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const res = runVerifyRegistryExports(process.cwd());
  if (!res.passed) {
    console.error(`[FAIL] ${res.name}: ${res.diagnostics.length} failure(s):`);
    for (const d of res.diagnostics) console.error(`  - ${d.file}: ${d.message}`);
    process.exit(1);
  }
  console.log(`[PASS] ${res.name}: verified ${res.checkedCount} manifest package export(s).`);
}
