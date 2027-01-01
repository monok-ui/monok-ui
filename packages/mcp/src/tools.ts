import fs from 'node:fs';
import path from 'node:path';
import {
  isSafeRelativePath,
  validateAnyManifest,
  validateManifest,
  validateRegistryIndex,
  validateVerificationRecord,
  type ManifestImplementation,
  type MaturityLevel,
  type MonokManifest,
  type RegistryIndex,
  type RegistryNativeServiceItem,
  type RegistryWorkItem,
  type TargetFramework,
  type TargetPlatform,
  type ValidationIssue,
  type VerificationRecord,
  type VerificationTier,
  type WorkComponentEntry,
  type WorkPlatform,
} from '@monok-ui/registry-schema';

export interface SearchComponentsArgs {
  query?: string;
  framework?: TargetFramework;
  platform?: TargetPlatform;
  style?: string;
  kind?: 'style' | 'component' | 'native-service';
  maturity?: MaturityLevel;
  verifiedOnly?: boolean;
}

export interface SearchComponentsResult {
  total: number;
  items: Array<{
    id: string;
    workId?: string;
    componentName?: string;
    name: string;
    version: string;
    kind: string;
    style?: string;
    verificationTier: VerificationTier;
    summary: string;
    useWhen: string[];
    avoidWhen: string[];
    platforms: string[];
  }>;
}

export interface GetComponentManifestArgs {
  id: string;
}

export interface GetComponentManifestResult {
  kind: 'work' | 'work-component' | 'native-service';
  work?: RegistryWorkItem;
  component?: WorkComponentEntry;
  manifest?: MonokManifest;
  verificationTier: VerificationTier;
  verifications: VerificationRecord[];
}

export interface PlanInstallArgs {
  id: string;
  framework: TargetFramework;
  platform?: TargetPlatform;
  renderer?: string;
  capabilities?: string[];
}

export interface PlanInstallResult {
  supported: boolean;
  id: string;
  version: string;
  license: 'MIT';
  verificationTier: VerificationTier;
  packageRef?: { name: string; version: string; subpath?: string };
  usage?: string[];
  dependencies: Record<string, string>;
  files: Array<{ source: string; target: string; sha256?: string }>;
  requiresNativeRebuild: boolean;
  missingRequiredCapabilities: string[];
  missingOptionalCapabilities: string[];
  fallback?: string;
  supportedAlternatives?: string[];
  installCommand?: string;
}

export interface ValidateManifestArgs {
  manifest: unknown;
}

export interface ValidateManifestToolResult {
  valid: boolean;
  errors: ValidationIssue[];
}

export interface StyleComparison {
  id: string;
  name: string;
  prefix: string;
  version: string;
  origin: string;
  platforms: Partial<Record<WorkPlatform, MaturityLevel>>;
  componentCount: number;
  dependencies: Record<string, string>;
  manifestPath: string;
}

function toKebab(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function matchComponent(comp: WorkComponentEntry, name: string): boolean {
  const needle = name.trim().toLowerCase();
  return comp.name.toLowerCase() === needle || toKebab(comp.name) === needle;
}

export class RegistryStore {
  readonly registryDir: string;

  constructor(registryDir: string) {
    this.registryDir = path.resolve(registryDir);
  }

  private resolveNativeManifestPath(relPath: string): string {
    if (!isSafeRelativePath(relPath)) {
      throw new Error(`Unsafe registry relative path: "${relPath}"`);
    }
    const inRegistry = path.resolve(this.registryDir, relPath);
    if (fs.existsSync(inRegistry)) return inRegistry;
    const inRepoRoot = path.resolve(this.registryDir, '..', relPath);
    if (fs.existsSync(inRepoRoot)) return inRepoRoot;
    throw new Error(`Native service manifest not found for "${relPath}"`);
  }

  loadIndex(): RegistryIndex {
    const indexPath = path.join(this.registryDir, 'index.json');
    if (!fs.existsSync(indexPath)) {
      throw new Error(`Registry index not found at "${indexPath}".`);
    }
    const parsed: unknown = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    const valid = validateRegistryIndex(parsed);
    if (!valid.ok) {
      throw new Error(
        `Invalid registry index: ${valid.errors.map((e) => `${e.path}: ${e.message}`).join('; ')}`
      );
    }
    return valid.value;
  }

  private loadVerifications(records: string[]): VerificationRecord[] {
    const verifications: VerificationRecord[] = [];
    for (const rel of records) {
      if (!isSafeRelativePath(rel)) continue;
      const full = path.resolve(this.registryDir, rel);
      if (!fs.existsSync(full)) continue;
      const parsed: unknown = JSON.parse(fs.readFileSync(full, 'utf8'));
      const valid = validateVerificationRecord(parsed);
      if (valid.ok) verifications.push(valid.value);
    }
    return verifications;
  }

  private resolveWork(
    index: RegistryIndex,
    id: string
  ): { work?: RegistryWorkItem; component?: WorkComponentEntry; native?: RegistryNativeServiceItem } {
    const trimmed = id.trim();
    const native = index.nativeServices.find((n) => n.id === trimmed || n.id === `@monok/${trimmed}`);
    if (native) return { native };

    const slash = trimmed.indexOf('/');
    if (slash > 0) {
      const styleId = trimmed.slice(0, slash);
      const compName = trimmed.slice(slash + 1);
      const work = index.works.find((w) => w.id === styleId);
      if (!work) throw new Error(`Style or work "${styleId}" not found.`);
      const component = work.components.find((c) => matchComponent(c, compName));
      if (!component) {
        throw new Error(`Component "${compName}" not found in "${styleId}".`);
      }
      return { work, component };
    }

    const work = index.works.find((w) => w.id === trimmed);
    if (work) {
      return { work, component: work.kind === 'component' ? work.components[0] : undefined };
    }

    const matches = index.works.filter((w) => w.components.some((c) => matchComponent(c, trimmed)));
    if (matches.length === 1) {
      const only = matches[0]!;
      return { work: only, component: only.components.find((c) => matchComponent(c, trimmed)) };
    }
    if (matches.length > 1) {
      const options = matches.map((m) => `${m.id}/${toKebab(trimmed)}`).join(', ');
      throw new Error(`"${trimmed}" exists in multiple styles: ${options}. Pick one explicitly.`);
    }

    throw new Error(`Artifact "${id}" not found in registry.`);
  }

  searchComponents(args: SearchComponentsArgs = {}): SearchComponentsResult {
    const index = this.loadIndex();
    const q = args.query?.trim().toLowerCase();
    const styleFilter = args.style?.trim().toLowerCase();
    const scored: Array<{ score: number; entry: SearchComponentsResult['items'][number] }> = [];

    if (!args.kind || args.kind === 'style' || args.kind === 'component') {
      for (const work of index.works) {
        if (args.verifiedOnly && work.verification.highestTier === 'community') continue;
        if (styleFilter && work.kind === 'style' && work.id !== styleFilter && work.prefix !== styleFilter) continue;
        if (styleFilter && work.kind !== 'style') continue;

        if (work.kind === 'style' && args.kind === 'style') {
          const platforms = Object.entries(work.platforms)
            .filter(([p, m]) => (!args.framework || p === args.framework) && (!args.maturity || m === args.maturity))
            .map(([p, m]) => `${p} (${m})`);
          if (platforms.length === 0 && (args.framework || args.maturity)) continue;
          const hay = `${work.id} ${work.name} ${work.origin} ${work.category}`.toLowerCase();
          if (q && !hay.includes(q)) continue;
          scored.push({
            score: q && work.id === q ? 100 : q ? 60 : 50,
            entry: {
              id: work.id,
              workId: work.id,
              name: work.name,
              version: work.version,
              kind: 'style',
              style: work.id,
              verificationTier: work.verification.highestTier,
              summary: `${work.name} style with ${work.components.length} components. ${work.origin}`,
              useWhen: [`Apps using the ${work.name} visual style`],
              avoidWhen: ['Mixing unrelated style aesthetics in the same section'],
              platforms,
            },
          });
          continue;
        }

        if (args.kind === 'component' && work.kind !== 'component' && !styleFilter) {
          // Include style components too when searching by component name/query.
        }

        for (const comp of work.components) {
          const platforms = Object.entries(comp.imports)
            .filter(([p]) => {
              const mat = work.platforms[p as WorkPlatform];
              if (args.framework && p !== args.framework) return false;
              if (args.maturity && mat !== args.maturity) return false;
              return true;
            })
            .map(([p]) => `${p} (${work.platforms[p as WorkPlatform] ?? 'experimental'})`);
          if (platforms.length === 0) continue;

          const refId = work.kind === 'component' ? work.id : `${work.id}/${toKebab(comp.name)}`;
          const kebab = toKebab(comp.name);
          const text = [
            refId,
            work.id,
            work.name,
            comp.name,
            kebab,
            comp.ai.summary,
            ...comp.ai.useWhen,
            ...comp.ai.avoidWhen,
          ]
            .join(' ')
            .toLowerCase();

          let score = 10;
          if (q) {
            if (refId === q || kebab === q || comp.name.toLowerCase() === q) score = 100;
            else if (work.id === q) score = 90;
            else if (kebab.includes(q) || comp.name.toLowerCase().includes(q)) score = 70;
            else if (comp.ai.summary.toLowerCase().includes(q)) score = 40;
            else if (text.includes(q)) score = 20;
            else continue;
          }

          scored.push({
            score,
            entry: {
              id: refId,
              workId: work.id,
              componentName: comp.name,
              name: work.kind === 'component' ? work.name : `${work.name} ${comp.name}`,
              version: work.version,
              kind: work.kind,
              style: work.kind === 'style' ? work.id : undefined,
              verificationTier: work.verification.highestTier,
              summary: comp.ai.summary,
              useWhen: comp.ai.useWhen,
              avoidWhen: comp.ai.avoidWhen,
              platforms,
            },
          });
        }
      }
    }

    if (!styleFilter && (!args.kind || args.kind === 'native-service')) {
      for (const svc of index.nativeServices) {
        if (args.verifiedOnly && svc.verification.highestTier === 'community') continue;
        const matching = svc.implementations.filter((impl) => {
          if (args.framework && impl.target.framework !== args.framework) return false;
          if (args.platform && impl.target.platform !== args.platform) return false;
          if (args.maturity && impl.maturity !== args.maturity) return false;
          return true;
        });
        if (matching.length === 0 && (args.framework || args.platform || args.maturity)) continue;
        const hay = `${svc.id} ${svc.name} ${svc.ai.summary} ${svc.ai.useWhen.join(' ')}`.toLowerCase();
        if (q && !hay.includes(q)) continue;
        scored.push({
          score: q && (svc.id === q || q === 'native-services') ? 100 : q ? 30 : 5,
          entry: {
            id: svc.id,
            name: svc.name,
            version: svc.version,
            kind: svc.kind,
            verificationTier: svc.verification.highestTier,
            summary: svc.ai.summary,
            useWhen: svc.ai.useWhen,
            avoidWhen: svc.ai.avoidWhen,
            platforms: matching.map((m) => `${m.target.framework}/${m.target.platform} (${m.maturity})`),
          },
        });
      }
    }

    scored.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
    return {
      total: scored.length,
      items: scored.map((s) => s.entry),
    };
  }

  getComponentManifest(args: GetComponentManifestArgs): GetComponentManifestResult {
    const index = this.loadIndex();
    const resolved = this.resolveWork(index, args.id);

    if (resolved.native) {
      const fullPath = this.resolveNativeManifestPath(resolved.native.manifestPath);
      const parsed: unknown = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const valid = validateManifest(parsed);
      if (!valid.ok) {
        throw new Error(`Invalid native manifest: ${valid.errors.map((e) => e.message).join('; ')}`);
      }
      return {
        kind: 'native-service',
        manifest: valid.value,
        verificationTier: resolved.native.verification.highestTier,
        verifications: this.loadVerifications(resolved.native.verification.records),
      };
    }

    const work = resolved.work!;
    return {
      kind: resolved.component && work.kind === 'style' ? 'work-component' : 'work',
      work,
      component: resolved.component,
      verificationTier: work.verification.highestTier,
      verifications: this.loadVerifications(work.verification.records),
    };
  }

  planInstall(args: PlanInstallArgs): PlanInstallResult {
    const index = this.loadIndex();
    const resolved = this.resolveWork(index, args.id);

    if (resolved.native) {
      const fullPath = this.resolveNativeManifestPath(resolved.native.manifestPath);
      const parsed: unknown = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      const valid = validateManifest(parsed);
      if (!valid.ok) throw new Error('Invalid native-services manifest.');
      const manifest = valid.value;
      const impl = manifest.implementations.find(
        (candidate: ManifestImplementation) =>
          candidate.target.framework === args.framework &&
          (!args.platform || candidate.target.platform === args.platform) &&
          (!args.renderer || candidate.target.renderer === args.renderer)
      );
      if (!impl) {
        return {
          supported: false,
          id: manifest.id,
          version: manifest.version,
          license: manifest.license,
          verificationTier: resolved.native.verification.highestTier,
          dependencies: {},
          files: [],
          requiresNativeRebuild: false,
          missingRequiredCapabilities: [],
          missingOptionalCapabilities: [],
          supportedAlternatives: manifest.implementations.map(
            (i) => `${i.target.framework}/${i.target.platform}`
          ),
        };
      }
      const caps = new Set(args.capabilities ?? []);
      return {
        supported: true,
        id: manifest.id,
        version: manifest.version,
        license: manifest.license,
        verificationTier: resolved.native.verification.highestTier,
        packageRef: impl.package,
        dependencies: impl.dependencies ?? {},
        files: impl.files ?? [],
        requiresNativeRebuild: Boolean(impl.nativeCapabilities?.requiresNativeRebuild),
        missingRequiredCapabilities: (impl.nativeCapabilities?.required ?? []).filter((c) => !caps.has(c)),
        missingOptionalCapabilities: (impl.nativeCapabilities?.optional ?? []).filter((c) => !caps.has(c)),
        fallback: impl.nativeCapabilities?.fallback,
        installCommand: impl.package
          ? `npm install --ignore-scripts ${impl.package.name}@${impl.package.version}`
          : undefined,
      };
    }

    const work = resolved.work!;
    const platform = args.framework as WorkPlatform;
    const maturity = work.platforms[platform];
    const comp = resolved.component;

    if (!maturity || (comp && !comp.imports[platform])) {
      return {
        supported: false,
        id: comp && work.kind === 'style' ? `${work.id}/${toKebab(comp.name)}` : work.id,
        version: work.version,
        license: work.license,
        verificationTier: work.verification.highestTier,
        dependencies: {},
        files: [],
        requiresNativeRebuild: false,
        missingRequiredCapabilities: [],
        missingOptionalCapabilities: [],
        supportedAlternatives: Object.keys(comp ? comp.imports : work.platforms),
      };
    }

    const pkgName = comp?.imports[platform]?.package ?? `@monok-ui/${work.id}`;
    const subpath = comp?.imports[platform]?.subpath ?? `./${platform}`;
    const importFrom = subpath === '.' ? pkgName : `${pkgName}/${subpath.replace(/^\.\//, '')}`;
    const usage = comp?.imports[platform]
      ? [
          `import { ${comp.imports[platform]!.export} } from '${importFrom}';`,
          ...(comp.imports[platform]!.styles ? [`import '${comp.imports[platform]!.styles}';`] : []),
        ]
      : [`import { ... } from '${pkgName}/${platform}';`, ...(platform !== 'react-native' ? [`import '${pkgName}/styles.css';`] : [])];

    return {
      supported: true,
      id: comp && work.kind === 'style' ? `${work.id}/${toKebab(comp.name)}` : work.id,
      version: work.version,
      license: work.license,
      verificationTier: work.verification.highestTier,
      packageRef: { name: pkgName, version: `^${work.version}`, subpath },
      usage,
      dependencies: work.dependencies ?? {},
      files: [],
      requiresNativeRebuild: false,
      missingRequiredCapabilities: [],
      missingOptionalCapabilities: [],
      installCommand: `npm install --ignore-scripts ${pkgName}@^${work.version}`,
    };
  }

  validateManifestInput(args: ValidateManifestArgs): ValidateManifestToolResult {
    const res = validateAnyManifest(args.manifest);
    return { valid: res.ok, errors: res.errors };
  }

  compareStyles(): { styles: StyleComparison[] } {
    const index = this.loadIndex();
    const styles = index.works
      .filter((w) => w.kind === 'style')
      .map((w) => ({
        id: w.id,
        name: w.name,
        prefix: w.prefix,
        version: w.version,
        origin: w.origin,
        platforms: w.platforms,
        componentCount: w.components.length,
        dependencies: w.dependencies ?? {},
        manifestPath: w.manifestPath,
      }));
    return { styles };
  }
}

export const MCP_TOOL_DEFINITIONS = [
  {
    name: 'search_components',
    description:
      'Search Monok UI works (styles, style components, feature components, and native services) by query, framework, style, kind, and maturity.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        framework: { type: 'string', enum: ['react', 'vue', 'angular', 'react-native', 'swift', 'kotlin'] },
        platform: { type: 'string', enum: ['web', 'ios', 'android'] },
        style: { type: 'string' },
        kind: { type: 'string', enum: ['style', 'component', 'native-service'] },
        maturity: { type: 'string', enum: ['experimental', 'preview', 'stable', 'deprecated'] },
        verifiedOnly: { type: 'boolean' },
      },
    },
  },
  {
    name: 'get_component_manifest',
    description:
      'Retrieve the manifest for a work ("liquid-glass", "player-card"), a component inside a style ("liquid-glass/button"), or "@monok/native-services".',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string' },
      },
    },
  },
  {
    name: 'plan_install',
    description:
      'Build an install plan for a work, style component, or native service without executing any scripts.',
    inputSchema: {
      type: 'object',
      required: ['id', 'framework'],
      properties: {
        id: { type: 'string' },
        framework: { type: 'string', enum: ['react', 'vue', 'angular', 'react-native', 'swift', 'kotlin'] },
        platform: { type: 'string', enum: ['web', 'ios', 'android'] },
        renderer: { type: 'string' },
        capabilities: { type: 'array', items: { type: 'string' } },
      },
    },
  },
  {
    name: 'validate_manifest',
    description:
      'Validate a Monok UI schema v2 work manifest or native-service manifest against MIT license and supply-chain safety rules.',
    inputSchema: {
      type: 'object',
      required: ['manifest'],
      properties: {
        manifest: { type: 'object' },
      },
    },
  },
  {
    name: 'compare_styles',
    description: 'Compare available independent styles (prefix, origin, platforms, component count, dependencies).',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
] as const;
