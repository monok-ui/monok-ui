import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CheckResult } from './verify-agent-notes.js';

interface PkgJson {
  name?: string;
  version?: string;
  exports?: Record<string, string | { import?: string; types?: string; default?: string }>;
}

interface ManifestPkgRef {
  name: string;
  version: string;
  subpath?: string;
}

interface NativeManifestFile {
  id: string;
  implementations: Array<{
    id: string;
    package?: ManifestPkgRef;
    dependencies?: Record<string, string>;
  }>;
}

/** Accepted platforms for schema v2 works under components/* and styles/*. */
const ACCEPTED_WORKS: Record<string, string[]> = {
  'glow-tile': ['react', 'vue', 'angular', 'react-native'],
  'player-card': ['react', 'vue', 'angular', 'react-native'],
  waveform: ['react', 'vue', 'angular', 'react-native'],
  'track-list': ['react', 'vue', 'angular', 'react-native'],
};

interface WorkManifestFile {
  id: string;
  version: string;
  platforms: Record<string, string>;
  components: Array<{
    name: string;
    imports: Record<string, { package: string; export: string; subpath: string; styles?: string }>;
  }>;
}

function coversVersion(range: string, version: string): boolean {
  const [major, minor] = version.split('.');
  return range.startsWith(major === '0' ? `^0.${minor}.` : `^${major}.`);
}

function findExport(exports: PkgJson['exports'], subpath: string) {
  if (exports?.[subpath]) return exports[subpath];
  for (const [pattern, target] of Object.entries(exports ?? {})) {
    const [start, end] = pattern.split('*');
    if (end === undefined) continue;
    if (subpath.startsWith(start!) && subpath.endsWith(end)) {
      const matched = subpath.slice(start!.length, subpath.length - end.length);
      if (typeof target === 'string') return target.replace('*', matched);
      return {
        import: target.import?.replace('*', matched),
        types: target.types?.replace('*', matched),
        default: target.default?.replace('*', matched),
      };
    }
  }
  return undefined;
}

function collectWorkspacePackages(rootDir: string): Map<string, { dir: string; pkg: PkgJson }> {
  const map = new Map<string, { dir: string; pkg: PkgJson }>();
  const scanDirs = [
    path.join(rootDir, 'packages'),
    path.join(rootDir, 'components'),
    path.join(rootDir, 'styles'),
    path.join(rootDir, 'native', 'bridges'),
  ];

  for (const base of scanDirs) {
    if (!fs.existsSync(base)) continue;
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const pkgPath = path.join(base, entry.name, 'package.json');
      if (!fs.existsSync(pkgPath)) continue;
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as PkgJson;
      if (pkg.name) map.set(pkg.name, { dir: path.dirname(pkgPath), pkg });
    }
  }
  return map;
}

export function runVerifyRegistryExports(rootDir: string = process.cwd()): CheckResult {
  const packages = collectWorkspacePackages(rootDir);
  const diagnostics: Array<{ file: string; message: string }> = [];
  let checked = 0;

  // Check native/manifest.json package refs
  const nativeManifestPath = path.join(rootDir, 'native', 'manifest.json');
  if (fs.existsSync(nativeManifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(nativeManifestPath, 'utf8')) as NativeManifestFile;
    for (const impl of manifest.implementations ?? []) {
      const ref = impl.package;
      if (!ref) continue;
      const found = packages.get(ref.name);
      if (!found) {
        diagnostics.push({ file: 'native/manifest.json', message: `(${impl.id}) unknown package "${ref.name}"` });
        continue;
      }
      if (found.pkg.version && !coversVersion(ref.version, found.pkg.version)) {
        diagnostics.push({
          file: 'native/manifest.json',
          message: `(${impl.id}) asks for ${ref.name}@${ref.version}, found ${found.pkg.version}`,
        });
      }
      const exp = findExport(found.pkg.exports, ref.subpath ?? '.');
      if (!exp) {
        diagnostics.push({ file: 'native/manifest.json', message: `(${impl.id}) missing export "${ref.subpath ?? '.'}"` });
        continue;
      }
      const target = typeof exp === 'string' ? exp : (exp.import ?? exp.default ?? exp.types);
      if (!target || !fs.existsSync(path.resolve(found.dir, target))) {
        diagnostics.push({ file: 'native/manifest.json', message: `(${impl.id}) missing built artifact for "${ref.name}"` });
        continue;
      }
      checked++;
    }
  }

  for (const container of ['components', 'styles'] as const) {
    const containerDir = path.join(rootDir, container);
    if (!fs.existsSync(containerDir)) continue;
    for (const entry of fs.readdirSync(containerDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(containerDir, entry.name);
      const hasPkg = fs.existsSync(path.join(dir, 'package.json'));
      const manifestPath = path.join(dir, 'manifest.json');
      const hasManifest = fs.existsSync(manifestPath);

      if (!hasPkg && !hasManifest) continue;
      if (hasPkg !== hasManifest) {
        diagnostics.push({
          file: `${container}/${entry.name}`,
          message: 'Incomplete work folder: must have both package.json and manifest.json, or neither.',
        });
        continue;
      }

      const relFile = path.posix.join(container, entry.name, 'manifest.json');
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as WorkManifestFile;

      for (const [platform, maturity] of Object.entries(manifest.platforms ?? {})) {
        const accepted = ACCEPTED_WORKS[manifest.id]?.includes(platform) ?? false;
        if (accepted !== (maturity === 'preview')) {
          const message = accepted
            ? 'passed the acceptance suite, so it is "preview"'
            : 'has not passed the acceptance suite, so it is "experimental"';
          diagnostics.push({ file: relFile, message: `(${platform}) ${message}` });
        }
      }

      for (const comp of manifest.components ?? []) {
        for (const [platform, imp] of Object.entries(comp.imports ?? {})) {
          const found = packages.get(imp.package);
          if (!found) {
            diagnostics.push({ file: relFile, message: `(${comp.name}/${platform}) unknown workspace package "${imp.package}"` });
            continue;
          }
          if (found.pkg.version && found.pkg.version !== manifest.version) {
            diagnostics.push({
              file: relFile,
              message: `(${comp.name}/${platform}) manifest version "${manifest.version}" does not match package version "${found.pkg.version}"`,
            });
          }
          const checkSubpath = (subpath: string, label: string) => {
            const exp = findExport(found.pkg.exports, subpath);
            if (!exp) {
              diagnostics.push({ file: relFile, message: `(${label}) package "${imp.package}" missing export "${subpath}"` });
              return;
            }
            const target = typeof exp === 'string' ? exp : (exp.import ?? exp.default ?? exp.types);
            if (!target || !fs.existsSync(path.resolve(found.dir, target))) {
              diagnostics.push({ file: relFile, message: `(${label}) missing built artifact for export "${subpath}"` });
              return;
            }
            checked++;
          };
          checkSubpath(imp.subpath, `${comp.name}/${platform}`);
          if (imp.styles && imp.styles.startsWith(`${imp.package}/`)) {
            checkSubpath(`./${imp.styles.slice(imp.package.length + 1)}`, `${comp.name}/${platform} styles`);
          }
        }
      }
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
