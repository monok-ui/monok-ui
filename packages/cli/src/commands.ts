import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import {
  isSafeRelativePath,
  validateLockfile,
  validateManifest,
  validateRegistryIndex,
  validateVerificationRecord,
  type ManifestImplementation,
  type MonokLockfile,
  type MonokManifest,
  type RegistryIndex,
  type TargetFramework,
  type TargetPlatform,
  type ValidationIssue,
  type VerificationRecord,
  type VerificationTier,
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
  // Outside this repository, use the copy that ships with the package.
  return path.dirname(createRequire(import.meta.url).resolve('@monok-ui/registry-schema/registry/index.json'));
}

/** Turns a short name such as "select" into a registry id. */
export function resolveArtifactId(registryDir: string, name: string): string {
  if (name.startsWith('@')) return name;
  const ids = new Set(loadRegistryIndex(registryDir).items.map((item) => item.id));
  const id = [`@monok/solid-${name}`, `@monok/${name}`, `@community/${name}`].find((candidate) => ids.has(candidate));
  if (!id) throw new Error(`Nothing is called "${name}". Try: monok search ${name}`);
  return id;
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

export function loadManifestFromRegistry(
  registryDir: string,
  id: string
): { manifest: MonokManifest; highestTier: VerificationTier; verifications: VerificationRecord[] } {
  const index = loadRegistryIndex(registryDir);
  const item = index.items.find((entry) => entry.id === id);
  if (!item) {
    throw new Error(`Artifact "${id}" not found in registry. Try: monok search <word>`);
  }
  const manifestPath = resolveContainedPath(registryDir, item.manifestPath, 'manifestPath');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Manifest file missing at "${manifestPath}".`);
  }
  const parsed: unknown = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const validated = validateManifest(parsed);
  if (!validated.ok) {
    const details = validated.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
    throw new Error(`Invalid manifest for "${id}": ${details}`);
  }

  const verifications: VerificationRecord[] = [];
  for (const recRelPath of item.verification.records) {
    const recPath = resolveContainedPath(registryDir, recRelPath, 'verification record');
    if (!fs.existsSync(recPath)) continue;
    const recParsed: unknown = JSON.parse(fs.readFileSync(recPath, 'utf8'));
    const recValid = validateVerificationRecord(recParsed);
    if (recValid.ok) {
      verifications.push(recValid.value);
    }
  }

  return {
    manifest: validated.value,
    highestTier: item.verification.highestTier,
    verifications,
  };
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

export interface ValidateCommandResult {
  ok: boolean;
  manifestPath: string;
  manifest?: MonokManifest;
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
  const result = validateManifest(parsed);
  if (!result.ok) {
    return { ok: false, manifestPath: abs, errors: result.errors };
  }
  return { ok: true, manifestPath: abs, manifest: result.value, errors: [] };
}

export interface SearchRegistryOptions {
  query?: string;
  framework?: TargetFramework;
  design?: string;
  kind?: string;
  registryDir?: string;
}

function scoreCliItem(item: RegistryIndex['items'][number], q: string): number {
  const idLower = item.id.toLowerCase();
  const slugLower = idLower.split('/')[1] ?? idLower;
  const nameLower = item.name.toLowerCase();
  if (idLower === q || slugLower === q || nameLower === q) return 100;
  if (slugLower.startsWith(q) || nameLower.startsWith(q)) return 80;
  if (idLower.includes(q) || nameLower.includes(q)) return 60;
  if (item.kind.toLowerCase().includes(q) || (item.designPack ?? '').toLowerCase().includes(q)) return 40;
  const secondary = [item.ai.summary, ...item.ai.useWhen].join(' ').toLowerCase();
  return secondary.includes(q) ? 20 : 0;
}

export function searchRegistry(options: SearchRegistryOptions = {}) {
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir();
  const index = loadRegistryIndex(registryDir);
  const q = options.query?.trim().toLowerCase() ?? '';
  const designFilter = options.design?.trim().toLowerCase();

  const scored: Array<{ score: number; item: RegistryIndex['items'][number] }> = [];
  for (const item of index.items) {
    if (options.kind && item.kind !== options.kind) continue;
    if (options.framework) {
      const hasFw = item.implementations.some((impl) => impl.target.framework === options.framework);
      if (!hasFw) continue;
    }
    if (designFilter) {
      const hay = (item.designPack ?? '').toLowerCase();
      if (!hay.includes(designFilter)) continue;
    }
    const score = q ? scoreCliItem(item, q) : 1;
    if (q && score <= 0) continue;
    scored.push({ score, item });
  }
  if (q) {
    scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.item.id.localeCompare(b.item.id)));
  }
  const items = scored.map((entry) => entry.item);

  const lines = items.map(
    (item) =>
      `${item.id}@${item.version} [${item.kind}] — ${item.implementations
        .map((i) => `${i.target.framework}/${i.target.platform}`)
        .join(', ')}`
  );

  return {
    total: items.length,
    items,
    formatted:
      items.length === 0
        ? 'No matching artifacts found.'
        : `Found ${items.length} artifact(s):\n${lines.map((l) => `  - ${l}`).join('\n')}`,
  };
}

export interface InitProjectOptions {
  framework: TargetFramework;
  platform: TargetPlatform;
  defaultDesignPack?: string;
  cwd?: string;
}

export function initProject(options: InitProjectOptions) {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const configPath = path.join(cwd, 'monok.json');
  const config = {
    schemaVersion: '1' as const,
    framework: options.framework,
    platform: options.platform,
    defaultDesignPack: options.defaultDesignPack ?? '@monok/sculpted-solid',
    paths: {
      components: 'src/components/monok',
      styles: 'src/styles/monok',
      ...(options.framework === 'uni-app' ? { uniModules: 'uni_modules' } : undefined),
    },
  };
  fs.mkdirSync(cwd, { recursive: true });
  fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
  return {
    configPath,
    config,
    formatted: `[INITIALIZED] Wrote ${configPath} (${config.framework}/${config.platform}, design: ${config.defaultDesignPack})`,
  };
}

export interface DoctorCheck {
  name: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export function doctorProject(options: { cwd?: string; registryDir?: string } = {}) {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir(cwd);
  const checks: DoctorCheck[] = [];

  // 1. Node runtime check
  const nodeMajor = Number(process.versions.node.split('.')[0] ?? 0);
  checks.push({
    name: 'node-version',
    status: nodeMajor >= 20 ? 'pass' : 'fail',
    detail: `Node.js v${process.versions.node} (requires >= 20)`,
  });

  // 2. monok.json config check
  const configPath = path.join(cwd, 'monok.json');
  if (!fs.existsSync(configPath)) {
    checks.push({
      name: 'monok-config',
      status: 'warn',
      detail: 'monok.json not found (run `monok init --framework <fw> --platform <plat>` to create)',
    });
  } else {
    try {
      const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
        schemaVersion?: string;
        framework?: string;
        platform?: string;
      };
      if (cfg.schemaVersion === '1' && cfg.framework && cfg.platform) {
        checks.push({
          name: 'monok-config',
          status: 'pass',
          detail: `Valid monok.json (${cfg.framework}/${cfg.platform})`,
        });
      } else {
        checks.push({
          name: 'monok-config',
          status: 'fail',
          detail: 'monok.json is missing schemaVersion="1", framework, or platform',
        });
      }
    } catch (err) {
      checks.push({
        name: 'monok-config',
        status: 'fail',
        detail: `Invalid JSON in monok.json: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  }

  // 3. Registry availability check
  try {
    const index = loadRegistryIndex(registryDir);
    checks.push({
      name: 'registry-index',
      status: 'pass',
      detail: `Loaded ${index.items.length} artifact(s) from ${registryDir}`,
    });
  } catch (err) {
    checks.push({
      name: 'registry-index',
      status: 'fail',
      detail: err instanceof Error ? err.message : String(err),
    });
  }

  // 4. Lockfile hygiene check
  const lockPath = path.join(cwd, 'monok.lock');
  if (!fs.existsSync(lockPath)) {
    checks.push({
      name: 'lockfile-status',
      status: 'pass',
      detail: 'No monok.lock yet (clean workspace)',
    });
  } else {
    try {
      const status = getProjectStatus({ cwd });
      checks.push({
        name: 'lockfile-status',
        status: status.hasModifications ? 'warn' : 'pass',
        detail: status.hasModifications
          ? `${status.files.filter((f) => f.state !== 'clean').length} modified/missing file(s) — run \`monok diff\` before upgrading`
          : `All ${status.files.length} locked file(s) match SHA-256`,
      });
    } catch (err) {
      checks.push({
        name: 'lockfile-status',
        status: 'fail',
        detail: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const ok = checks.every((c) => c.status !== 'fail');
  const lines = checks.map((c) => `  [${c.status.toUpperCase()}] ${c.name.padEnd(16)} ${c.detail}`);
  return {
    ok,
    checks,
    formatted: `Monok UI Doctor\n${lines.join('\n')}\nOverall: ${ok ? 'OK' : 'FAIL'}`,
  };
}

export interface InspectCommandResult {
  manifest: MonokManifest;
  highestTier: VerificationTier;
  verifications: VerificationRecord[];
  formatted: string;
}

export function inspectComponent(
  id: string,
  options: { registryDir?: string } = {}
): InspectCommandResult {
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir();
  const { manifest, highestTier, verifications } = loadManifestFromRegistry(
    registryDir,
    resolveArtifactId(registryDir, id)
  );

  const lines: string[] = [
    `${manifest.name} (${manifest.id}@${manifest.version})`,
    `Kind: ${manifest.kind} | License: ${manifest.license} | Author: ${manifest.author}`,
    `Verification Tier: ${highestTier}${manifest.designPack ? ` | Design Pack: ${manifest.designPack}` : ''}${manifest.behaviorContract ? ` | Contract: ${manifest.behaviorContract.id}@${manifest.behaviorContract.version}` : ''}`,
    '',
    `Summary: ${manifest.ai.summary}`,
    'Use When:',
    ...manifest.ai.useWhen.map((u) => `  + ${u}`),
    'Avoid When:',
    ...manifest.ai.avoidWhen.map((a) => `  - ${a}`),
    '',
    'Target Matrix:',
  ];

  for (const impl of manifest.implementations) {
    const renderer = impl.target.renderer ? ` (${impl.target.renderer})` : '';
    const rebuild = impl.nativeCapabilities?.requiresNativeRebuild ? 'YES (native rebuild)' : 'no';
    const fallback = impl.nativeCapabilities?.fallback ? ` | fallback: ${impl.nativeCapabilities.fallback}` : '';
    lines.push(
      `  * ${impl.id}: ${impl.target.framework} / ${impl.target.platform}${renderer} | ${impl.distribution} | maturity=${impl.maturity} | rebuild=${rebuild}${fallback}`
    );
  }

  return {
    manifest,
    highestTier,
    verifications,
    formatted: lines.join('\n'),
  };
}

export interface PlanAddOptions {
  /** Read from monok.json or package.json when left out. */
  framework?: TargetFramework;
  /** The first platform the component supports when left out. */
  platform?: TargetPlatform;
  renderer?: string;
  registryDir?: string;
  cwd?: string;
}

export interface InstallImpactPlan {
  id: string;
  name: string;
  version: string;
  license: 'MIT';
  verificationTier: VerificationTier;
  contractVersion?: string;
  implementation: ManifestImplementation;
  files: Array<{ source: string; target: string; sha256?: string }>;
  packageRef?: { name: string; version: string; subpath?: string };
  dependencies: Record<string, string>;
  peerDependencies: Record<string, string>;
  /** Packages that `add` installs. */
  packages: Record<string, string>;
  usage: string[];
  requiresNativeRebuild: boolean;
  nativeCapabilities: {
    required: string[];
    optional: string[];
    fallback?: string;
  };
  formatted: string;
}

export function planAdd(name: string, options: PlanAddOptions = {}): InstallImpactPlan {
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir(options.cwd);
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const id = resolveArtifactId(registryDir, name);
  const { manifest, highestTier } = loadManifestFromRegistry(registryDir, id);
  const framework = options.framework ?? detectFramework(cwd);
  if (!framework) {
    throw new Error(
      'Cannot tell which framework this app uses. Add --framework react, vue, angular, react-native, uni-app or wc.'
    );
  }

  const matches = manifest.implementations.filter(
    (impl) =>
      impl.target.framework === framework &&
      (options.platform === undefined || impl.target.platform === options.platform) &&
      (options.renderer === undefined || impl.target.renderer === options.renderer)
  );

  const implementation = matches[0];
  if (!implementation) {
    const alternatives = manifest.implementations
      .map(
        (i) =>
          `${i.target.framework}/${i.target.platform}${i.target.renderer ? `(${i.target.renderer})` : ''} [${i.maturity}]`
      )
      .join(', ');
    throw new Error(
      `No implementation of "${id}" supports target ${framework}${options.platform ? `/${options.platform}` : ''}${options.renderer ? ` (${options.renderer})` : ''}. Supported targets: ${alternatives}`
    );
  }

  // Validate every declared source & target path before any install action
  const files = implementation.files ?? [];
  for (const file of files) {
    resolveContainedPath(registryDir, file.source, 'source');
    resolveContainedPath(cwd, file.target, 'target');
  }

  const requiresNativeRebuild = implementation.nativeCapabilities?.requiresNativeRebuild ?? false;
  const nativeCapabilities = {
    required: implementation.nativeCapabilities?.required ?? [],
    optional: implementation.nativeCapabilities?.optional ?? [],
    fallback: implementation.nativeCapabilities?.fallback,
  };

  const dependencies = implementation.dependencies ?? {};
  const peerDependencies = implementation.peerDependencies ?? {};
  const packageRef = implementation.package;
  const packages = { ...(packageRef ? { [packageRef.name]: packageRef.version } : undefined), ...dependencies };
  const usage =
    implementation.usage ??
    (packageRef ? [`import { ... } from '${path.posix.join(packageRef.name, packageRef.subpath ?? '.')}';`] : []);

  const lines: string[] = [
    `Install Plan: ${manifest.id}@${manifest.version} (${implementation.id})`,
    `Target: ${implementation.target.framework} / ${implementation.target.platform}${implementation.target.renderer ? ` (${implementation.target.renderer})` : ''}`,
    `Distribution: ${implementation.distribution} | Maturity: ${implementation.maturity}`,
    `License: ${manifest.license} | Verification Tier: ${highestTier}`,
    `Native Rebuild Required: ${requiresNativeRebuild ? 'YES — rebuild native iOS/Android binary' : 'No'}`,
  ];

  if (nativeCapabilities.required.length > 0) {
    lines.push(`Required Native Capabilities: ${nativeCapabilities.required.join(', ')}`);
  }
  if (nativeCapabilities.optional.length > 0) {
    lines.push(`Optional Native Capabilities: ${nativeCapabilities.optional.join(', ')}`);
  }
  if (nativeCapabilities.fallback) {
    lines.push(`Fallback Semantics: ${nativeCapabilities.fallback}`);
  }
  if (files.length > 0) {
    lines.push('Target Files:');
    for (const f of files) {
      lines.push(`  + ${f.target} (from ${f.source})`);
    }
  }
  if (implementation.package) {
    const sub = implementation.package.subpath ? ` (subpath: ${implementation.package.subpath})` : '';
    lines.push(`Package Import: ${implementation.package.name}@${implementation.package.version}${sub}`);
  }
  const depKeys = Object.keys(dependencies);
  if (depKeys.length > 0) {
    lines.push(`NPM Dependencies: ${depKeys.map((k) => `${k}@${dependencies[k]}`).join(', ')}`);
  }
  const peerKeys = Object.keys(peerDependencies);
  if (peerKeys.length > 0) {
    lines.push(`Peer Dependencies: ${peerKeys.map((k) => `${k}@${peerDependencies[k]}`).join(', ')}`);
  }
  lines.push('Install Scripts: NONE (Monok CLI never executes third-party install scripts)');

  return {
    id: manifest.id,
    name: manifest.name,
    version: manifest.version,
    license: manifest.license,
    verificationTier: highestTier,
    contractVersion: manifest.behaviorContract?.version,
    implementation,
    files,
    packageRef: implementation.package,
    dependencies,
    peerDependencies,
    packages,
    usage,
    requiresNativeRebuild,
    nativeCapabilities,
    formatted: lines.join('\n'),
  };
}

export interface AddComponentOptions extends PlanAddOptions {
  dryRun?: boolean;
  /** Overwrites files that were changed in the app. */
  yes?: boolean;
  /** Set to false to leave the packages to the caller. */
  install?: boolean;
  /** Runs the package manager. Tests replace it. */
  runInstall?: (command: string[], cwd: string) => void;
}

export interface AddComponentResult {
  plan: InstallImpactPlan;
  dryRun: boolean;
  writtenFiles: string[];
  lockfilePath: string;
  /** Undefined when there is nothing to install. */
  installCommand?: string[];
  /** Peer dependencies the app does not have yet. */
  missingPeers: Record<string, string>;
}

function readLockfileOrEmpty(cwd: string): MonokLockfile {
  const lockPath = path.join(cwd, 'monok.lock');
  if (!fs.existsSync(lockPath)) {
    return { schemaVersion: '1', entries: {} };
  }
  const parsed: unknown = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  const valid = validateLockfile(parsed);
  if (!valid.ok) {
    const details = valid.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
    throw new Error(`Corrupted monok.lock at "${lockPath}": ${details}`);
  }
  return valid.value;
}

export function addComponent(name: string, options: AddComponentOptions = {}): AddComponentResult {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir(cwd);
  const plan = planAdd(name, { ...options, cwd, registryDir });
  const lockfilePath = path.join(cwd, 'monok.lock');
  const installCommand =
    Object.keys(plan.packages).length > 0 ? getInstallCommand(cwd, plan.packages) : undefined;
  const appDependencies = readAppDependencies(cwd);
  const missingPeers = Object.fromEntries(
    Object.entries(plan.peerDependencies).filter(([peer]) => !(peer in (appDependencies ?? {})))
  );

  if (options.dryRun) {
    return {
      plan,
      dryRun: true,
      writtenFiles: [],
      lockfilePath,
      installCommand,
      missingPeers,
    };
  }

  // Check everything first, so that a problem leaves the app as it was.
  const pending: Array<{ target: string; absolute: string; contents: Buffer }> = [];
  for (const file of plan.files) {
    const srcAbs = resolveContainedPath(registryDir, file.source, 'source');
    const absolute = resolveContainedPath(cwd, file.target, 'target');
    if (!fs.existsSync(srcAbs)) {
      throw new Error(`Registry source file missing: "${srcAbs}".`);
    }
    const contents = fs.readFileSync(srcAbs);
    const actualHash = sha256Buffer(contents);
    if (file.sha256 && file.sha256 !== actualHash) {
      throw new Error(`SHA-256 mismatch for "${file.source}": expected ${file.sha256}, computed ${actualHash}.`);
    }
    if (!options.yes && fs.existsSync(absolute) && !fs.readFileSync(absolute).equals(contents)) {
      throw new Error(`"${file.target}" already exists with other content. Add --yes to overwrite it.`);
    }
    pending.push({ target: file.target, absolute, contents });
  }

  if (installCommand && options.install !== false) {
    if (!appDependencies) {
      throw new Error(`No package.json in "${cwd}". Run this in the folder of your app.`);
    }
    // Install scripts stay off, so a first install of the whole app must not happen here.
    if (Object.keys(appDependencies).length > 0 && !hasInstalledPackages(cwd)) {
      throw new Error('Install the dependencies of your app first, then run this again.');
    }
    (options.runInstall ?? runInstall)(installCommand, cwd);
  }

  const fileRecords: Record<string, { sha256: string }> = {};
  const writtenFiles: string[] = [];
  for (const { target, absolute, contents } of pending) {
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    fs.writeFileSync(absolute, contents);
    fileRecords[target] = { sha256: sha256Buffer(contents) };
    writtenFiles.push(target);
  }

  const integritySeed =
    Object.keys(fileRecords).length > 0
      ? Object.entries(fileRecords)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([rel, rec]) => `${rel}:${rec.sha256}`)
          .join('\n')
      : `${plan.id}@${plan.version}:${plan.implementation.id}:${plan.packageRef?.name ?? ''}`;
  const integrity = `sha256-${sha256String(integritySeed)}`;

  const lock = readLockfileOrEmpty(cwd);
  lock.entries[plan.id] = {
    id: plan.id,
    implementationId: plan.implementation.id,
    version: plan.version,
    installedAt: new Date().toISOString(),
    target: plan.implementation.target,
    ...(plan.contractVersion ? { contractVersion: plan.contractVersion } : {}),
    distribution: plan.implementation.distribution,
    integrity,
    files: fileRecords,
  };

  const verifiedLock = validateLockfile(lock);
  if (!verifiedLock.ok) {
    throw new Error(`Internal lockfile validation error: ${JSON.stringify(verifiedLock.errors)}`);
  }

  fs.mkdirSync(cwd, { recursive: true });
  fs.writeFileSync(lockfilePath, `${JSON.stringify(lock, null, 2)}\n`, 'utf8');

  return {
    plan,
    dryRun: false,
    writtenFiles,
    lockfilePath,
    installCommand,
    missingPeers,
  };
}

export type FileStatusState = 'clean' | 'modified' | 'missing';

export interface FileStatusItem {
  artifactId: string;
  version: string;
  file: string;
  state: FileStatusState;
  expectedSha256: string;
  actualSha256?: string;
}

export interface ProjectStatusResult {
  lockfileFound: boolean;
  entriesCount: number;
  files: FileStatusItem[];
  hasModifications: boolean;
  formatted: string;
}

export function getProjectStatus(options: { cwd?: string } = {}): ProjectStatusResult {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const lockPath = path.join(cwd, 'monok.lock');

  if (!fs.existsSync(lockPath)) {
    return {
      lockfileFound: false,
      entriesCount: 0,
      files: [],
      hasModifications: false,
      formatted: 'No monok.lock found in project directory.',
    };
  }

  const lock = readLockfileOrEmpty(cwd);
  const files: FileStatusItem[] = [];

  for (const entry of Object.values(lock.entries)) {
    for (const [relPath, rec] of Object.entries(entry.files)) {
      const abs = resolveContainedPath(cwd, relPath, 'lockfile entry');
      if (!fs.existsSync(abs)) {
        files.push({
          artifactId: entry.id,
          version: entry.version,
          file: relPath,
          state: 'missing',
          expectedSha256: rec.sha256,
        });
      } else {
        const actualSha256 = sha256Buffer(fs.readFileSync(abs));
        files.push({
          artifactId: entry.id,
          version: entry.version,
          file: relPath,
          state: actualSha256 === rec.sha256 ? 'clean' : 'modified',
          expectedSha256: rec.sha256,
          actualSha256,
        });
      }
    }
  }

  const hasModifications = files.some((f) => f.state !== 'clean');
  const lines: string[] = [
    `Monok Project Status (${Object.keys(lock.entries).length} installed artifact(s), ${files.length} tracked file(s)):`,
  ];
  for (const f of files) {
    lines.push(`  [${f.state.toUpperCase().padEnd(8)}] ${f.file} (${f.artifactId}@${f.version})`);
  }
  if (files.length === 0) {
    lines.push('  (No copied source files tracked; only package references installed.)');
  }

  return {
    lockfileFound: true,
    entriesCount: Object.keys(lock.entries).length,
    files,
    hasModifications,
    formatted: lines.join('\n'),
  };
}

export interface ProjectDiffResult extends ProjectStatusResult {
  changedFiles: FileStatusItem[];
}

export function diffProject(options: { cwd?: string } = {}): ProjectDiffResult {
  const status = getProjectStatus(options);
  const changedFiles = status.files.filter((f) => f.state !== 'clean');

  const lines: string[] = [];
  if (!status.lockfileFound) {
    lines.push(status.formatted);
  } else if (changedFiles.length === 0) {
    lines.push('All tracked Monok files match monok.lock original SHA-256 digests (clean).');
  } else {
    lines.push(`Detected ${changedFiles.length} locally changed or missing Monok file(s):`);
    for (const f of changedFiles) {
      if (f.state === 'missing') {
        lines.push(`  [MISSING ] ${f.file} (expected sha256=${f.expectedSha256.slice(0, 12)}...)`);
      } else {
        lines.push(
          `  [MODIFIED] ${f.file} (locked=${f.expectedSha256.slice(0, 12)}... current=${(f.actualSha256 ?? '').slice(0, 12)}...)`
        );
      }
    }
  }

  return {
    ...status,
    changedFiles,
    formatted: lines.join('\n'),
  };
}

export interface RegistryStatsResult {
  totalArtifacts: number;
  totalImplementations: number;
  communityTemplates: number;
  byKind: Record<string, number>;
  byDesignPack: Record<string, number>;
  byTarget: Record<string, number>;
  byMaturity: Record<string, number>;
  formatted: string;
}

export function getRegistryStats(options: { registryDir?: string; cwd?: string } = {}): RegistryStatsResult {
  const registryDir = options.registryDir ?? resolveDefaultRegistryDir(options.cwd);
  const manifestsDir = path.join(registryDir, 'manifests');
  const byKind: Record<string, number> = {};
  const byDesignPack: Record<string, number> = {};
  const byTarget: Record<string, number> = {};
  const byMaturity: Record<string, number> = {};
  let totalArtifacts = 0;
  let totalImplementations = 0;
  let communityTemplates = 0;

  for (const file of fs.readdirSync(manifestsDir).sort()) {
    if (!file.endsWith('.json')) continue;
    const raw = JSON.parse(fs.readFileSync(path.join(manifestsDir, file), 'utf8')) as {
      id?: string;
      kind?: string;
      designPack?: string;
      implementations?: Array<{
        maturity?: string;
        target?: { framework?: string; platform?: string };
      }>;
    };
    totalArtifacts += 1;
    if (raw.id?.startsWith('@community/')) communityTemplates += 1;
    const kind = raw.kind ?? 'unknown';
    byKind[kind] = (byKind[kind] ?? 0) + 1;
    const pack = raw.designPack ?? 'none';
    byDesignPack[pack] = (byDesignPack[pack] ?? 0) + 1;

    for (const impl of raw.implementations ?? []) {
      totalImplementations += 1;
      const targetKey = `${impl.target?.framework ?? 'unknown'}/${impl.target?.platform ?? 'unknown'}`;
      byTarget[targetKey] = (byTarget[targetKey] ?? 0) + 1;
      const maturity = impl.maturity ?? 'unknown';
      byMaturity[maturity] = (byMaturity[maturity] ?? 0) + 1;
    }
  }

  const formatMap = (m: Record<string, number>) =>
    Object.entries(m)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([k, v]) => `  - ${k}: ${v}`);

  const formatted = [
    `Monok UI Marketplace Stats (${totalArtifacts} artifacts, ${totalImplementations} target impls, ${communityTemplates} community templates)`,
    'By Kind:',
    ...formatMap(byKind),
    'By Design Pack:',
    ...formatMap(byDesignPack),
    'By Target:',
    ...formatMap(byTarget),
    'By Maturity:',
    ...formatMap(byMaturity),
  ].join('\n');

  return {
    totalArtifacts,
    totalImplementations,
    communityTemplates,
    byKind,
    byDesignPack,
    byTarget,
    byMaturity,
    formatted,
  };
}
