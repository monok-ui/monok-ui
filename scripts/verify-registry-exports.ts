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

interface ManifestFile {
  id: string;
  implementations: Array<{
    id: string;
    target: { framework: string; platform: string };
    maturity: string;
    package?: ManifestPkgRef;
    dependencies?: Record<string, string>;
  }>;
}

const ACCEPTED_ON_WEB = ['react/web', 'vue/web', 'angular/web'];
const ACCEPTED_EVERYWHERE = [...ACCEPTED_ON_WEB, 'react-native/ios', 'react-native/android'];
/** What the acceptance suite in packages/conformance covers. Only these may call themselves `preview`. */
const ACCEPTED: Record<string, string[]> = {
  '@monok/solid-button': ACCEPTED_EVERYWHERE,
  '@monok/solid-input': ACCEPTED_EVERYWHERE,
  '@monok/solid-checkbox': ACCEPTED_EVERYWHERE,
  '@monok/solid-switch': ACCEPTED_EVERYWHERE,
  '@monok/solid-select': ACCEPTED_EVERYWHERE,
  '@monok/solid-combobox': ACCEPTED_EVERYWHERE,
  '@monok/solid-dropdown-menu': ACCEPTED_EVERYWHERE,
  '@monok/solid-popover': ACCEPTED_EVERYWHERE,
  '@monok/solid-tooltip': ACCEPTED_EVERYWHERE,
  '@monok/solid-dialog': ACCEPTED_EVERYWHERE,
  '@monok/solid-tabs': ACCEPTED_EVERYWHERE,
  '@monok/solid-toast': ACCEPTED_EVERYWHERE,
  '@monok/solid-textarea': ACCEPTED_ON_WEB,
  '@monok/solid-radio-group': ACCEPTED_ON_WEB,
  '@monok/solid-slider': ACCEPTED_ON_WEB,
  '@monok/solid-number-input': ACCEPTED_ON_WEB,
  '@monok/solid-pin-input': ACCEPTED_ON_WEB,
  '@monok/solid-toggle-group': ACCEPTED_ON_WEB,
  '@monok/solid-date-picker': ACCEPTED_ON_WEB,
  '@monok/solid-file-upload': ACCEPTED_ON_WEB,
  '@monok/solid-badge': ACCEPTED_ON_WEB,
  '@monok/solid-card': ACCEPTED_ON_WEB,
  '@monok/solid-avatar': ACCEPTED_ON_WEB,
  '@monok/solid-alert': ACCEPTED_ON_WEB,
  '@monok/solid-progress': ACCEPTED_ON_WEB,
  '@monok/spinner': ACCEPTED_ON_WEB,
  '@monok/solid-skeleton': ACCEPTED_ON_WEB,
  '@monok/solid-empty-state': ACCEPTED_ON_WEB,
  '@monok/separator': ACCEPTED_ON_WEB,
  '@monok/solid-alert-dialog': ACCEPTED_ON_WEB,
  '@monok/solid-sheet': ACCEPTED_ON_WEB,
  '@monok/solid-context-menu': ACCEPTED_ON_WEB,
  '@monok/solid-hover-card': ACCEPTED_ON_WEB,
  '@monok/solid-command-palette': ACCEPTED_ON_WEB,
  '@monok/solid-accordion': ACCEPTED_ON_WEB,
  '@monok/solid-breadcrumb': ACCEPTED_ON_WEB,
  '@monok/solid-pagination': ACCEPTED_ON_WEB,
  '@monok/solid-stepper': ACCEPTED_ON_WEB,
  '@monok/solid-table': ACCEPTED_ON_WEB,
  '@monok/solid-toolbar': ACCEPTED_ON_WEB,
  '@monok/solid-navigation-bar': ACCEPTED_ON_WEB,
  '@monok/solid-tab-bar': ACCEPTED_ON_WEB,
  '@monok/solid-search-field': ACCEPTED_ON_WEB,
  '@monok/solid-list': ACCEPTED_ON_WEB,
  '@monok/solid-sidebar': ACCEPTED_ON_WEB,
  '@monok/solid-scroll-edge': ACCEPTED_ON_WEB,
  '@monok/solid-chip': ACCEPTED_ON_WEB,
  '@monok/solid-swipe-actions': ACCEPTED_ON_WEB,
  '@monok/solid-page-control': ACCEPTED_ON_WEB,
  '@monok/solid-pull-to-refresh': ACCEPTED_ON_WEB,
  '@monok/solid-notification': ACCEPTED_ON_WEB,
  '@monok/solid-fab': ACCEPTED_ON_WEB,
  '@monok/solid-tip': ACCEPTED_ON_WEB,
  '@monok/solid-edit-menu': ACCEPTED_ON_WEB,
  '@monok/solid-list-index': ACCEPTED_ON_WEB,
  '@monok/solid-wheel-picker': ACCEPTED_ON_WEB,
  '@monok/solid-wheel-date-picker': ACCEPTED_ON_WEB,
  '@monok/solid-message-list': ACCEPTED_ON_WEB,
  '@monok/solid-message-bar': ACCEPTED_ON_WEB,
  '@monok/solid-reorder-list': ACCEPTED_ON_WEB,
  '@monok/solid-color-well': ACCEPTED_ON_WEB,
  '@monok/solid-action-sheet': ACCEPTED_ON_WEB,
};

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

/** A range such as ^0.2.0 only covers 0.2.x, so it has to name the version this repository builds. */
function coversVersion(range: string, version: string): boolean {
  const [major, minor] = version.split('.');
  return range.startsWith(major === '0' ? `^0.${minor}.` : `^${major}.`);
}

/** Finds the export for a subpath, including patterns such as "./sfc/*". */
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
      const target = `${impl.target.framework}/${impl.target.platform}`;
      const accepted = ACCEPTED[manifest.id]?.includes(target) ?? false;
      if (accepted !== (impl.maturity === 'preview')) {
        const message = accepted ? 'passed the acceptance suite, so it is "preview"' : 'has not passed the acceptance suite, so it is "experimental"';
        diagnostics.push({ file: relFile, message: `(${impl.id}) ${target} ${message}` });
      }

      const ref = impl.package;
      const wanted = { ...impl.dependencies, ...(ref ? { [ref.name]: ref.version } : undefined) };
      for (const [name, range] of Object.entries(wanted)) {
        const version = packages.get(name)?.pkg.version;
        if (version && !coversVersion(range, version)) {
          diagnostics.push({ file: relFile, message: `(${impl.id}) asks for ${name}@${range}, but this repository has ${version}` });
        }
      }
      if (!ref) continue;
      const found = packages.get(ref.name);
      if (!found) {
        diagnostics.push({ file: relFile, message: `(${impl.id}) unknown workspace package "${ref.name}"` });
        continue;
      }

      const subpath = ref.subpath ?? '.';
      const exp = findExport(found.pkg.exports, subpath);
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

  for (const container of ['components', 'styles'] as const) {
    const containerDir = path.join(rootDir, container);
    if (!fs.existsSync(containerDir)) continue;
    for (const entry of fs.readdirSync(containerDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory()) continue;
      const manifestPath = path.join(containerDir, entry.name, 'manifest.json');
      if (!fs.existsSync(manifestPath)) continue;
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
