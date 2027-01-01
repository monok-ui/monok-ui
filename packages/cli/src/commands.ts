import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import {
  isSafeRelativePath,
  validateAnyManifest,
  validateLockfile,
  validateManifest,
  validateRegistryIndex,
  type MaturityLevel,
  type MonokLockfile,
  type MonokManifest,
  type RegistryIndex,
  type RegistryNativeServiceItem,
  type RegistryWorkItem,
  type TargetFramework,
  type TargetPlatform,
  type ValidationIssue,
  type VerificationTier,
  type WorkComponentEntry,
  type WorkManifest,
  type WorkPlatform,
} from '@monok-ui/registry-schema';
import {
  detectFramework,
  getInstallCommand,
  hasInstalledPackages,
  readAppDependencies,
  runInstall,
} from './project.js';

export function sha256Buffer(data: Buffer): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function sha256String(text: string): string {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function toKebab(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function matchComponent(comp: WorkComponentEntry, name: string): boolean {
  const needle = name.trim().toLowerCase();
  return comp.name.toLowerCase() === needle || toKebab(comp.name) === needle;
}

export function resolveDefaultRegistryDir(cwd: string = process.cwd()): string {
  const candidates = [
    path.resolve(cwd, 'registry'),
    path.resolve(cwd, '..', '..', 'registry'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'index.json'))) {
      return dir;
    }
  }
  return path.dirname(createRequire(import.meta.url).resolve('@monok-ui/registry-schema/registry/index.json'));
}

export function resolveContainedPath(baseDir: string, relativePath: string, label: string): string {
  if (!isSafeRelativePath(relativePath)) {
    throw new Error(`Unsafe ${label} path "${relativePath}": path traversal and absolute paths are blocked.`);
  }
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, relativePath);
  const rel = path.relative(resolvedBase, resolvedTarget);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Path "${relativePath}" escapes project root "${resolvedBase}".`);
  }
  return resolvedTarget;
}

export function loadRegistryIndex(registryDir: string): RegistryIndex {
  const indexPath = path.join(registryDir, 'index.json');
  if (!fs.existsSync(indexPath)) {
    throw new Error(`Registry index not found at "${indexPath}".`);
  }
  const parsed: unknown = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  const validated = validateRegistryIndex(parsed);
  if (!validated.ok) {
    const details = validated.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
    throw new Error(`Invalid registry index at "${indexPath}": ${details}`);
  }
  return validated.value;
}

export interface ResolvedTarget {
  id: string;
  work?: RegistryWorkItem;
  component?: WorkComponentEntry;
  native?: RegistryNativeServiceItem;
  nativeManifest?: MonokManifest;
}

function loadNativeManifest(registryDir: string, relPath: string): MonokManifest {
  const inRegistry = path.resolve(registryDir, relPath);
  const inRepoRoot = path.resolve(registryDir, '..', relPath);
  const file = fs.existsSync(inRegistry) ? inRegistry : fs.existsSync(inRepoRoot) ? inRepoRoot : null;
  if (!file) {
    throw new Error(`Native service manifest missing for "${relPath}".`);
  }
  const parsed: unknown = JSON.parse(fs.readFileSync(file, 'utf8'));
  const validated = validateManifest(parsed);
  if (!validated.ok) {
    throw new Error(`Invalid native manifest: ${validated.errors.map((e) => e.message).join('; ')}`);
  }
  return validated.value;
}

/**
 * Resolves `liquid-glass`, `liquid-glass/button`, `player-card`, `native-services`,
 * or an ambiguous bare component name like `button` (listing matching styles).
 */
export function resolveArtifact(registryDir: string, name: string): ResolvedTarget {
  const index = loadRegistryIndex(registryDir);
  const trimmed = name.trim();

  const native = index.nativeServices.find((n) => n.id === trimmed || n.id === `@monok/${trimmed}`);
  if (native) {
    return { id: native.id, native, nativeManifest: loadNativeManifest(registryDir, native.manifestPath) };
  }

  const slash = trimmed.indexOf('/');
  if (slash > 0) {
    const styleId = trimmed.slice(0, slash);
    const compName = trimmed.slice(slash + 1);
    const work = index.works.find((w) => w.id === styleId);
    if (!work) {
      throw new Error(`Nothing is called "${styleId}". Try: monok search ${styleId}`);
    }
    const comp = work.components.find((c) => matchComponent(c, compName));
    if (!comp) {
      throw new Error(`"${work.id}" has no component named "${compName}".`);
    }
    return { id: `${work.id}/${toKebab(comp.name)}`, work, component: comp };
  }

  const exactWork = index.works.find((w) => w.id === trimmed);
  if (exactWork) {
    return {
      id: exactWork.id,
      work: exactWork,
      component: exactWork.kind === 'component' ? exactWork.components[0] : undefined,
    };
  }

  const matches = index.works.filter((w) => w.components.some((c) => matchComponent(c, trimmed)));
  if (matches.length === 1) {
    const only = matches[0]!;
    const comp = only.components.find((c) => matchComponent(c, trimmed))!;
    return { id: `${only.id}/${toKebab(comp.name)}`, work: only, component: comp };
  }
  if (matches.length > 1) {
    const options = matches.map((m) => `${m.id}/${toKebab(trimmed)}`).join(', ');
    throw new Error(`"${trimmed}" exists in multiple styles: ${options}. Pick one explicitly.`);
  }

  throw new Error(`Nothing is called "${name}". Try: monok search ${name}`);
}

export interface ValidateCommandResult {
  ok: boolean;
  manifestPath: string;
  manifest?: WorkManifest | MonokManifest;
  errors: ValidationIssue[];
}

export function validateManifestFile(manifestPath: string): ValidateCommandResult {
  const abs = path.resolve(manifestPath);
  if (!fs.existsSync(abs)) {
    return {
      ok: false,
      manifestPath: abs,
      errors: [{ path: '$', message: `File not found: ${abs}` }],
    };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(abs, 'utf8'));
  } catch (err) {
    return {
      ok: false,
      manifestPath: abs,
      errors: [{ path: '$', message: `Invalid JSON: ${err instanceof Error ? err.message : String(err)}` }],
    };
  }
  const validated = validateAnyManifest(parsed);
  if (!validated.ok) {
    return { ok: false, manifestPath: abs, errors: validated.errors };
  }
  return { ok: true, manifestPath: abs, manifest: validated.value, errors: [] };
}

export interface SearchRegistryItem {
  id: string;
  name: string;
  version: string;
  kind: string;
  style?: string;
  verificationTier: VerificationTier;
  summary: string;
  platforms: string[];
}

export function searchRegistry(options: {
  query?: string;
  framework?: TargetFramework;
  style?: string;
  kind?: string;
  registryDir?: string;
}): { total: number; items: SearchRegistryItem[]; formatted: string } {
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir();
  const index = loadRegistryIndex(registryDir);
  const q = options.query?.trim().toLowerCase();
  const styleFilter = options.style?.trim().toLowerCase();
  const scored: Array<{ score: number; item: SearchRegistryItem }> = [];

  if (!options.kind || options.kind === 'style' || options.kind === 'component') {
    for (const work of index.works) {
      if (styleFilter && work.kind === 'style' && work.id !== styleFilter && work.prefix !== styleFilter) continue;
      if (styleFilter && work.kind !== 'style') continue;

      if (work.kind === 'style' && (!options.kind || options.kind === 'style') && !q) {
        const platforms = Object.entries(work.platforms)
          .filter(([p]) => !options.framework || p === options.framework)
          .map(([p, m]) => `${p} (${m})`);
        if (options.framework && platforms.length === 0) continue;
        scored.push({
          score: 100,
          item: {
            id: work.id,
            name: work.name,
            version: work.version,
            kind: 'style',
            style: work.id,
            verificationTier: work.verification.highestTier,
            summary: `${work.name} style (${work.components.length} components). ${work.origin}`,
            platforms,
          },
        });
        continue;
      }

      for (const comp of work.components) {
        if (options.kind === 'style' && work.kind !== 'style') continue;
        if (options.kind === 'component' && work.kind === 'style' && !q && !styleFilter) continue;
        const platforms = Object.entries(comp.imports)
          .filter(([p]) => !options.framework || p === options.framework)
          .map(([p]) => `${p} (${work.platforms[p as WorkPlatform] ?? 'experimental'})`);
        if (options.framework && platforms.length === 0) continue;

        const refId = work.kind === 'component' ? work.id : `${work.id}/${toKebab(comp.name)}`;
        const kebab = toKebab(comp.name);
        let score = 50;
        if (q) {
          if (refId === q || kebab === q || comp.name.toLowerCase() === q) score = 100;
          else if (work.id === q) score = 90;
          else if (kebab.includes(q) || comp.name.toLowerCase().includes(q)) score = 70;
          else if (comp.ai.summary.toLowerCase().includes(q)) score = 40;
          else if (`${comp.ai.useWhen.join(' ')} ${comp.ai.avoidWhen.join(' ')}`.toLowerCase().includes(q)) score = 20;
          else continue;
        }
        scored.push({
          score,
          item: {
            id: refId,
            name: work.kind === 'component' ? work.name : `${work.name} ${comp.name}`,
            version: work.version,
            kind: work.kind,
            style: work.kind === 'style' ? work.id : undefined,
            verificationTier: work.verification.highestTier,
            summary: comp.ai.summary,
            platforms,
          },
        });
      }
    }
  }

  if (!styleFilter && (!options.kind || options.kind === 'native-service')) {
    for (const svc of index.nativeServices) {
      const platforms = svc.implementations
        .filter((i) => !options.framework || i.target.framework === options.framework)
        .map((i) => `${i.target.framework}/${i.target.platform} (${i.maturity})`);
      if (options.framework && platforms.length === 0) continue;
      if (q && !`${svc.id} ${svc.name} ${svc.ai.summary}`.toLowerCase().includes(q)) continue;
      scored.push({
        score: q && (svc.id === q || q === 'native-services') ? 100 : 30,
        item: {
          id: svc.id,
          name: svc.name,
          version: svc.version,
          kind: svc.kind,
          verificationTier: svc.verification.highestTier,
          summary: svc.ai.summary,
          platforms,
        },
      });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id));
  const items = scored.map((s) => s.item);
  const lines = [`Found ${items.length} registry item(s):`];
  for (const item of items) {
    lines.push(`  - ${item.id} (${item.name} v${item.version}, ${item.kind}) — ${item.platforms.join(', ')}`);
  }
  return { total: items.length, items, formatted: lines.join('\n') };
}

export function inspectComponent(
  name: string,
  options: { registryDir?: string } = {}
): { resolved: ResolvedTarget; formatted: string } {
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir();
  const resolved = resolveArtifact(registryDir, name);

  if (resolved.nativeManifest) {
    const m = resolved.nativeManifest;
    const lines = [
      `${m.name} (${m.id} v${m.version})`,
      `Kind: ${m.kind} | License: ${m.license} | Tier: ${resolved.native?.verification.highestTier ?? 'official'}`,
      `Summary: ${m.ai.summary}`,
      'Implementations:',
      ...m.implementations.map(
        (i) => `  - ${i.id}: ${i.target.framework}/${i.target.platform} (${i.distribution}, ${i.maturity})`
      ),
    ];
    return { resolved, formatted: lines.join('\n') };
  }

  const work = resolved.work!;
  const comp = resolved.component;
  const lines = [
    comp && work.kind === 'style'
      ? `${work.name} ${comp.name} (${resolved.id} v${work.version})`
      : `${work.name} (${work.id} v${work.version})`,
    `Kind: ${work.kind} | Prefix: ${work.prefix} | License: ${work.license} | Origin: ${work.origin}`,
    `Platforms: ${Object.entries(work.platforms).map(([p, m]) => `${p} (${m})`).join(', ')}`,
  ];
  if (comp) {
    lines.push(`Summary: ${comp.ai.summary}`);
    lines.push(`Use when: ${comp.ai.useWhen.join('; ')}`);
    lines.push(`Avoid when: ${comp.ai.avoidWhen.join('; ')}`);
    lines.push('Imports:');
    for (const [p, imp] of Object.entries(comp.imports)) {
      if (!imp) continue;
      const from = imp.subpath === '.' ? imp.package : `${imp.package}/${imp.subpath.replace(/^\.\//, '')}`;
      lines.push(`  - ${p}: import { ${imp.export} } from '${from}';${imp.styles ? ` // ${imp.styles}` : ''}`);
    }
  } else {
    lines.push(`Components (${work.components.length}): ${work.components.map((c) => toKebab(c.name)).join(', ')}`);
  }
  return { resolved, formatted: lines.join('\n') };
}

export interface AddPlan {
  id: string;
  version: string;
  license: 'MIT';
  distribution: 'package' | 'source';
  packages: Record<string, string>;
  usage: string[];
  files: Array<{ source: string; target: string; sha256?: string }>;
  requiresNativeRebuild: boolean;
  missingPeers: Record<string, string>;
  maturity: MaturityLevel;
  framework: TargetFramework;
  platform: TargetPlatform;
  formatted: string;
}

export function planAdd(
  name: string,
  options: {
    cwd?: string;
    registryDir?: string;
    framework?: TargetFramework;
    platform?: TargetPlatform;
    renderer?: string;
  } = {}
): AddPlan {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir(cwd);
  const resolved = resolveArtifact(registryDir, name);

  if (resolved.nativeManifest) {
    const m = resolved.nativeManifest;
    const fw = options.framework ?? detectFramework(cwd) ?? 'swift';
    const plat = options.platform ?? (fw === 'kotlin' ? 'android' : 'ios');
    const impl = m.implementations.find(
      (i) => i.target.framework === fw && i.target.platform === plat && (!options.renderer || i.target.renderer === options.renderer)
    );
    if (!impl) {
      const supported = m.implementations.map((i) => `${i.target.framework}/${i.target.platform}`).join(', ');
      throw new Error(`No implementation of "${m.id}" supports ${fw}/${plat}. Supported: ${supported}`);
    }
    const packages: Record<string, string> = {};
    if (impl.package) packages[impl.package.name] = impl.package.version;
    const files = impl.files ?? [];
    const lines = [
      `Plan: add ${m.id}@${m.version} (${fw}/${plat}, ${impl.distribution}, ${impl.maturity})`,
      `License: ${m.license}`,
      ...(files.length > 0 ? [`Files (${files.length}):`, ...files.map((f) => `  - ${f.target}`)] : []),
      ...(Object.keys(packages).length > 0 ? [`Packages: ${Object.entries(packages).map(([k, v]) => `${k}@${v}`).join(', ')}`] : []),
    ];
    return {
      id: m.id,
      version: m.version,
      license: m.license,
      distribution: impl.distribution,
      packages,
      usage: impl.usage ?? [],
      files,
      requiresNativeRebuild: Boolean(impl.nativeCapabilities?.requiresNativeRebuild),
      missingPeers: {},
      maturity: impl.maturity,
      framework: fw,
      platform: plat,
      formatted: lines.join('\n'),
    };
  }

  const work = resolved.work!;
  const framework = (options.framework ?? detectFramework(cwd)) as WorkPlatform | undefined;
  if (!framework) {
    throw new Error('Could not detect framework. Pass --framework react|vue|angular|react-native.');
  }
  const maturity = work.platforms[framework];
  if (!maturity) {
    throw new Error(`"${work.id}" does not support "${framework}". Supported: ${Object.keys(work.platforms).join(', ')}`);
  }
  const comp = resolved.component;
  if (comp && !comp.imports[framework]) {
    throw new Error(`"${resolved.id}" does not support "${framework}". Supported: ${Object.keys(comp.imports).join(', ')}`);
  }

  const pkgName = comp?.imports[framework]?.package ?? `@monok-ui/${work.id}`;
  const packages: Record<string, string> = { [pkgName]: `^${work.version}` };
  const usage = comp?.imports[framework]
    ? [
        `import { ${comp.imports[framework]!.export} } from '${
          comp.imports[framework]!.subpath === '.'
            ? pkgName
            : `${pkgName}/${comp.imports[framework]!.subpath.replace(/^\.\//, '')}`
        }';`,
        ...(comp.imports[framework]!.styles ? [`import '${comp.imports[framework]!.styles}';`] : []),
      ]
    : [
        `import { ... } from '${pkgName}/${framework}';`,
        ...(framework !== 'react-native' ? [`import '${pkgName}/styles.css';`] : []),
      ];

  const appDeps = readAppDependencies(cwd) ?? {};
  const missingPeers: Record<string, string> = {};
  if (framework === 'react') {
    if (!('react' in appDeps)) missingPeers['react'] = '>=18.0.0';
    if (!('react-dom' in appDeps)) missingPeers['react-dom'] = '>=18.0.0';
  } else if (framework === 'vue' && !('vue' in appDeps)) {
    missingPeers['vue'] = '>=3.5.0';
  } else if (framework === 'angular' && !('@angular/core' in appDeps)) {
    missingPeers['@angular/core'] = '>=17.1.0';
  }

  const platform: TargetPlatform = options.platform ?? (framework === 'react-native' ? 'ios' : 'web');
  const lines = [
    `Plan: add ${resolved.id}@${work.version} (${framework}, package, ${maturity})`,
    `License: ${work.license}`,
    `Package: ${pkgName}@^${work.version}`,
    'Usage:',
    ...usage.map((u) => `  ${u}`),
  ];
  return {
    id: resolved.id,
    version: work.version,
    license: work.license,
    distribution: 'package',
    packages,
    usage,
    files: [],
    requiresNativeRebuild: false,
    missingPeers,
    maturity,
    framework,
    platform,
    formatted: lines.join('\n'),
  };
}

function readLockfile(cwd: string): MonokLockfile {
  const lockPath = path.join(cwd, 'monok.lock');
  if (!fs.existsSync(lockPath)) {
    return { schemaVersion: '1', entries: {} };
  }
  const parsed: unknown = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  const validated = validateLockfile(parsed);
  if (!validated.ok) throw new Error(`Invalid monok.lock: ${validated.errors.map((e) => e.message).join('; ')}`);
  return validated.value;
}

export function addComponent(
  name: string,
  options: {
    cwd?: string;
    registryDir?: string;
    framework?: TargetFramework;
    platform?: TargetPlatform;
    renderer?: string;
    dryRun?: boolean;
    install?: boolean;
    runInstall?: (command: string[], cwd: string) => void;
  } = {}
): {
  plan: AddPlan;
  dryRun: boolean;
  writtenFiles: string[];
  installCommand?: string[];
  missingPeers: Record<string, string>;
  lockfilePath: string;
  formatted: string;
} {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir(cwd);
  const plan = planAdd(name, {
    cwd,
    registryDir,
    framework: options.framework,
    platform: options.platform,
    renderer: options.renderer,
  });
  const lockfilePath = path.join(cwd, 'monok.lock');
  const installCommand =
    Object.keys(plan.packages).length > 0 ? getInstallCommand(cwd, plan.packages) : undefined;

  if (options.dryRun) {
    return {
      plan,
      dryRun: true,
      writtenFiles: [],
      installCommand,
      missingPeers: plan.missingPeers,
      lockfilePath,
      formatted: `${plan.formatted}\n(dry run — nothing changed)`,
    };
  }

  const writtenFiles: string[] = [];
  const fileHashes: Record<string, { sha256: string }> = {};

  if (plan.distribution === 'source' && plan.files.length > 0) {
    for (const file of plan.files) {
      const repoRoot = path.resolve(registryDir, '..');
      const srcInReg = path.resolve(registryDir, file.source);
      const srcInRepo = path.resolve(repoRoot, file.source);
      const src = fs.existsSync(srcInReg) ? srcInReg : fs.existsSync(srcInRepo) ? srcInRepo : null;
      if (!src) throw new Error(`Source file missing for "${file.source}".`);
      const buf = fs.readFileSync(src);
      const digest = sha256Buffer(buf);
      if (file.sha256 && file.sha256 !== digest) {
        throw new Error(`SHA-256 mismatch for "${file.source}"`);
      }
      const dest = resolveContainedPath(cwd, file.target, 'target');
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      writtenFiles.push(file.target);
      fileHashes[file.target] = { sha256: digest };
    }
  }

  if (installCommand && options.install !== false) {
    if (!hasInstalledPackages(cwd)) {
      throw new Error(
        'Install the dependencies of your app first (node_modules is missing). Monok runs installs with --ignore-scripts.'
      );
    }
    const exec = options.runInstall ?? runInstall;
    exec(installCommand, cwd);
  }

  const lock = readLockfile(cwd);
  lock.entries[plan.id] = {
    id: plan.id,
    implementationId: `${plan.framework}-${plan.platform}`,
    version: plan.version,
    installedAt: new Date().toISOString(),
    target: { framework: plan.framework, platform: plan.platform },
    distribution: plan.distribution,
    integrity: `sha256-${sha256String(JSON.stringify(plan.packages) + JSON.stringify(fileHashes))}`,
    files: fileHashes,
  };
  fs.writeFileSync(lockfilePath, JSON.stringify(lock, null, 2) + '\n', 'utf8');

  const lines = [
    plan.formatted,
    ...(writtenFiles.length > 0 ? [`Copied ${writtenFiles.length} file(s).`] : []),
    `Updated ${lockfilePath}`,
  ];
  return {
    plan,
    dryRun: false,
    writtenFiles,
    installCommand,
    missingPeers: plan.missingPeers,
    lockfilePath,
    formatted: lines.join('\n'),
  };
}

export function initProject(options: {
  framework: TargetFramework;
  platform: TargetPlatform;
  defaultDesignPack?: string;
  cwd?: string;
}): { configPath: string; formatted: string } {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const configPath = path.join(cwd, 'monok.json');
  const config = {
    schemaVersion: '1' as const,
    framework: options.framework,
    platform: options.platform,
    ...(options.defaultDesignPack ? { defaultDesignPack: options.defaultDesignPack } : {}),
    paths: { components: 'src/components/monok' },
  };
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n', 'utf8');
  return { configPath, formatted: `Wrote ${configPath}` };
}

export function getProjectStatus(options: { cwd?: string } = {}): {
  entries: Array<{ id: string; version: string; distribution: string; target: string }>;
  formatted: string;
} {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const lock = readLockfile(cwd);
  const entries = Object.values(lock.entries).map((e) => ({
    id: e.id,
    version: e.version,
    distribution: e.distribution,
    target: `${e.target.framework}/${e.target.platform}`,
  }));
  const formatted =
    entries.length === 0
      ? 'No Monok artifacts recorded in monok.lock.'
      : ['Installed Monok artifacts:', ...entries.map((e) => `  - ${e.id}@${e.version} (${e.distribution}, ${e.target})`)].join('\n');
  return { entries, formatted };
}

export function getRegistryStats(options: { registryDir?: string } = {}): {
  totalWorks: number;
  totalStyles: number;
  totalFeatureComponents: number;
  totalComponents: number;
  totalNativeServices: number;
  byPlatform: Record<string, number>;
  formatted: string;
} {
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir();
  const index = loadRegistryIndex(registryDir);
  const totalStyles = index.works.filter((w) => w.kind === 'style').length;
  const totalFeatureComponents = index.works.filter((w) => w.kind === 'component').length;
  const totalComponents = index.works.reduce((sum, w) => sum + w.components.length, 0);
  const byPlatform: Record<string, number> = {};
  for (const work of index.works) {
    for (const comp of work.components) {
      for (const p of Object.keys(comp.imports)) {
        byPlatform[p] = (byPlatform[p] ?? 0) + 1;
      }
    }
  }
  const formatted = [
    'Monok UI Marketplace Stats',
    `  Works: ${index.works.length} (${totalStyles} styles, ${totalFeatureComponents} feature components)`,
    `  Components: ${totalComponents}`,
    `  Native services: ${index.nativeServices.length}`,
    `  By platform: ${Object.entries(byPlatform).map(([k, v]) => `${k}=${v}`).join(', ')}`,
  ].join('\n');
  return {
    totalWorks: index.works.length,
    totalStyles,
    totalFeatureComponents,
    totalComponents,
    totalNativeServices: index.nativeServices.length,
    byPlatform,
    formatted,
  };
}

export function doctorProject(options: { cwd?: string; registryDir?: string } = {}): {
  ok: boolean;
  checks: Array<{ name: string; ok: boolean; detail: string }>;
  formatted: string;
} {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir(cwd);
  const checks: Array<{ name: string; ok: boolean; detail: string }> = [];

  try {
    const idx = loadRegistryIndex(registryDir);
    checks.push({ name: 'registry', ok: true, detail: `Valid v${idx.schemaVersion} (${idx.works.length} works)` });
  } catch (err) {
    checks.push({ name: 'registry', ok: false, detail: err instanceof Error ? err.message : String(err) });
  }

  const fw = detectFramework(cwd);
  checks.push({ name: 'framework', ok: Boolean(fw), detail: fw ?? 'Not detected (pass --framework)' });

  const hasNodeModules = hasInstalledPackages(cwd);
  checks.push({ name: 'dependencies', ok: hasNodeModules, detail: hasNodeModules ? 'Found node_modules' : 'Missing node_modules' });

  const ok = checks.every((c) => c.ok);
  const formatted = checks.map((c) => `[${c.ok ? 'OK' : 'WARN'}] ${c.name}: ${c.detail}`).join('\n');
  return { ok, checks, formatted };
}
