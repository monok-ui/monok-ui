import fs from 'node:fs';
import path from 'node:path';
import {
  isSafeRelativePath,
  validateManifest,
  validateRegistryIndex,
  validateVerificationRecord,
  type ManifestImplementation,
  type MonokManifest,
  type RegistryIndex,
  type RegistryIndexItem,
  type TargetFramework,
  type TargetPlatform,
  type ValidationIssue,
  type VerificationRecord,
  type VerificationTier,
} from '@monok-ui/registry-schema';

export interface SearchComponentsArgs {
  query?: string;
  framework?: TargetFramework;
  platform?: TargetPlatform;
  design?: string;
  maturity?: 'experimental' | 'preview' | 'stable' | 'deprecated';
  verifiedOnly?: boolean;
}

export interface SearchComponentsResult {
  total: number;
  items: Array<{
    id: string;
    name: string;
    version: string;
    kind: string;
    designPack?: string;
    verificationTier: VerificationTier;
    summary: string;
    useWhen: string[];
    avoidWhen: string[];
    matchingTargets: Array<{
      id: string;
      framework: TargetFramework;
      platform: TargetPlatform;
      renderer?: string;
      distribution: string;
      maturity: string;
      requiresNativeRebuild?: boolean;
    }>;
  }>;
}

export interface GetComponentManifestArgs {
  id: string;
  version?: string;
}

export interface GetComponentManifestResult {
  manifest: MonokManifest;
  verificationTier: VerificationTier;
  verifications: VerificationRecord[];
}

export interface PlanInstallArgs {
  id: string;
  framework: TargetFramework;
  platform: TargetPlatform;
  renderer?: string;
  capabilities?: string[];
}

export interface PlanInstallResult {
  supported: boolean;
  id: string;
  version: string;
  license: 'MIT';
  verificationTier: VerificationTier;
  implementation?: ManifestImplementation;
  files: Array<{ source: string; target: string; sha256?: string }>;
  packageRef?: { name: string; version: string; subpath?: string };
  dependencies: Record<string, string>;
  peerDependencies: Record<string, string>;
  requiresNativeRebuild: boolean;
  missingRequiredCapabilities: string[];
  missingOptionalCapabilities: string[];
  fallback?: string;
  supportedAlternatives?: Array<{
    id: string;
    framework: TargetFramework;
    platform: TargetPlatform;
    renderer?: string;
    maturity: string;
  }>;
  installCommand?: string;
}

export interface ValidateManifestArgs {
  manifest: unknown;
}

export interface ValidateManifestToolResult {
  valid: boolean;
  errors: ValidationIssue[];
}

export class RegistryStore {
  readonly registryDir: string;

  constructor(registryDir: string) {
    this.registryDir = path.resolve(registryDir);
  }

  private resolveSafe(relPath: string): string {
    if (!isSafeRelativePath(relPath)) {
      throw new Error(`Unsafe registry relative path: "${relPath}"`);
    }
    const resolved = path.resolve(this.registryDir, relPath);
    const rel = path.relative(this.registryDir, resolved);
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
      throw new Error(`Registry path escapes root: "${relPath}"`);
    }
    return resolved;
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

  searchComponents(args: SearchComponentsArgs = {}): SearchComponentsResult {
    const index = this.loadIndex();
    const queryLower = args.query?.trim().toLowerCase();
    const designLower = args.design?.trim().toLowerCase();

    const scored: Array<{ score: number; entry: SearchComponentsResult['items'][number] }> = [];

    for (const item of index.items) {
      if (args.verifiedOnly && item.verification.highestTier === 'community') {
        continue;
      }

      if (designLower) {
        const dp = (item.designPack ?? '').toLowerCase();
        if (!dp || (!dp.includes(designLower) && dp !== designLower)) {
          continue;
        }
      }

      const matchingImpls = item.implementations.filter((impl) => {
        if (args.framework && impl.target.framework !== args.framework) return false;
        if (args.platform && impl.target.platform !== args.platform) return false;
        if (args.maturity && impl.maturity !== args.maturity) return false;
        return true;
      });

      if ((args.framework || args.platform || args.maturity) && matchingImpls.length === 0) {
        continue;
      }

      const score = queryLower ? scoreRegistryQuery(item, queryLower) : 1;
      if (queryLower && score <= 0) {
        continue;
      }

      scored.push({
        score,
        entry: {
          id: item.id,
          name: item.name,
          version: item.version,
          kind: item.kind,
          ...(item.designPack ? { designPack: item.designPack } : {}),
          verificationTier: item.verification.highestTier,
          summary: item.ai.summary,
          useWhen: item.ai.useWhen,
          avoidWhen: item.ai.avoidWhen,
          matchingTargets: matchingImpls.map((impl) => ({
            id: impl.id,
            framework: impl.target.framework,
            platform: impl.target.platform,
            ...(impl.target.renderer ? { renderer: impl.target.renderer } : {}),
            distribution: impl.distribution,
            maturity: impl.maturity,
            ...(impl.requiresNativeRebuild !== undefined
              ? { requiresNativeRebuild: impl.requiresNativeRebuild }
              : {}),
          })),
        },
      });
    }

    if (queryLower) {
      scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.entry.id.localeCompare(b.entry.id)));
    }
    const filtered = scored.map((s) => s.entry);

    return { total: filtered.length, items: filtered };
  }

  getComponentManifest(args: GetComponentManifestArgs): GetComponentManifestResult {
    const index = this.loadIndex();
    const item = index.items.find((i) => i.id === args.id);
    if (!item) {
      throw new Error(`Component "${args.id}" not found in registry.`);
    }
    if (args.version && item.version !== args.version) {
      throw new Error(
        `Version "${args.version}" for "${args.id}" not found (available: "${item.version}").`
      );
    }

    const manifestPath = this.resolveSafe(item.manifestPath);
    const parsed: unknown = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const valid = validateManifest(parsed);
    if (!valid.ok) {
      throw new Error(
        `Invalid manifest "${item.manifestPath}": ${valid.errors.map((e) => `${e.path}: ${e.message}`).join('; ')}`
      );
    }

    const verifications: VerificationRecord[] = [];
    for (const recRel of item.verification.records) {
      const recPath = this.resolveSafe(recRel);
      if (!fs.existsSync(recPath)) continue;
      const recParsed: unknown = JSON.parse(fs.readFileSync(recPath, 'utf8'));
      const recValid = validateVerificationRecord(recParsed);
      if (recValid.ok) verifications.push(recValid.value);
    }

    return {
      manifest: valid.value,
      verificationTier: item.verification.highestTier,
      verifications,
    };
  }

  planInstall(args: PlanInstallArgs): PlanInstallResult {
    const { manifest, verificationTier } = this.getComponentManifest({ id: args.id });
    const impl = manifest.implementations.find(
      (candidate) =>
        candidate.target.framework === args.framework &&
        candidate.target.platform === args.platform &&
        (args.renderer === undefined || candidate.target.renderer === args.renderer)
    );

    if (!impl) {
      return {
        supported: false,
        id: manifest.id,
        version: manifest.version,
        license: manifest.license,
        verificationTier,
        files: [],
        dependencies: {},
        peerDependencies: {},
        requiresNativeRebuild: false,
        missingRequiredCapabilities: [],
        missingOptionalCapabilities: [],
        supportedAlternatives: manifest.implementations.map((i) => ({
          id: i.id,
          framework: i.target.framework,
          platform: i.target.platform,
          ...(i.target.renderer ? { renderer: i.target.renderer } : {}),
          maturity: i.maturity,
        })),
      };
    }

    const providedCaps = new Set((args.capabilities ?? []).map((c) => c.toLowerCase()));
    const requiredCaps = impl.nativeCapabilities?.required ?? [];
    const optionalCaps = impl.nativeCapabilities?.optional ?? [];
    const missingRequiredCapabilities = requiredCaps.filter((c) => !providedCaps.has(c.toLowerCase()));
    const missingOptionalCapabilities = optionalCaps.filter((c) => !providedCaps.has(c.toLowerCase()));

    const rendererFlag = impl.target.renderer ? ` --renderer ${impl.target.renderer}` : '';
    const installCommand = `monok add ${manifest.id} --framework ${impl.target.framework} --platform ${impl.target.platform}${rendererFlag}`;

    return {
      supported: true,
      id: manifest.id,
      version: manifest.version,
      license: manifest.license,
      verificationTier,
      implementation: impl,
      files: impl.files ?? [],
      ...(impl.package ? { packageRef: impl.package } : {}),
      dependencies: impl.dependencies ?? {},
      peerDependencies: impl.peerDependencies ?? {},
      requiresNativeRebuild: impl.nativeCapabilities?.requiresNativeRebuild ?? false,
      missingRequiredCapabilities,
      missingOptionalCapabilities,
      ...(impl.nativeCapabilities?.fallback ? { fallback: impl.nativeCapabilities.fallback } : {}),
      installCommand,
    };
  }

  validateManifestInput(args: ValidateManifestArgs): ValidateManifestToolResult {
    const res = validateManifest(args.manifest);
    return {
      valid: res.ok,
      errors: res.ok ? [] : res.errors,
    };
  }

  compareDesignPacks() {
    const index = this.loadIndex();
    const packMap = new Map<string, { id: string; artifactCount: number; frameworks: Set<string>; designPackRecords: string[] }>();

    for (const item of index.items) {
      const packId = item.designPack;
      if (!packId) continue;
      let entry = packMap.get(packId);
      if (!entry) {
        entry = { id: packId, artifactCount: 0, frameworks: new Set(), designPackRecords: [] };
        packMap.set(packId, entry);
      }
      entry.artifactCount++;
      for (const impl of item.implementations) {
        entry.frameworks.add(impl.target.framework);
      }
      if (item.kind === 'design-pack') {
        entry.designPackRecords.push(item.id);
      }
    }

    const packs = Array.from(packMap.values()).map((p) => ({
      designPack: p.id,
      artifactCount: p.artifactCount,
      frameworks: Array.from(p.frameworks).sort(),
      packManifestIds: p.designPackRecords,
    }));

    return { total: packs.length, packs };
  }
}

function scoreRegistryQuery(item: RegistryIndexItem, queryLower: string): number {
  const idLower = item.id.toLowerCase();
  const slugLower = idLower.split('/')[1] ?? idLower;
  const nameLower = item.name.toLowerCase();

  if (idLower === queryLower || slugLower === queryLower || nameLower === queryLower) return 100;
  if (slugLower.startsWith(queryLower) || nameLower.startsWith(queryLower)) return 80;
  if (idLower.includes(queryLower) || nameLower.includes(queryLower)) return 60;

  const contractLower = (item.behaviorContract?.id ?? '').toLowerCase();
  const packLower = (item.designPack ?? '').toLowerCase();
  if (contractLower.includes(queryLower) || packLower.includes(queryLower)) return 40;

  const secondary = [
    item.ai.summary,
    ...item.ai.useWhen,
    ...item.ai.avoidWhen,
    ...(item.ai.composition ?? []),
  ]
    .join(' ')
    .toLowerCase();
  return secondary.includes(queryLower) ? 20 : 0;
}

export const MCP_TOOL_DEFINITIONS = [
  {
    name: 'search_components',
    description:
      'Search the Monok UI sparse component marketplace by keyword, framework, platform, design pack, or verification tier.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Free-text search over id, name, summary, and useWhen.' },
        framework: {
          type: 'string',
          enum: ['react', 'vue', 'angular', 'uni-app', 'react-native', 'wc', 'swift', 'kotlin', 'css'],
        },
        platform: {
          type: 'string',
          enum: [
            'web',
            'h5',
            'mp-weixin-webview',
            'mp-weixin-skyline',
            'mp-alipay',
            'app-vue-ios',
            'app-vue-android',
            'ios',
            'android',
          ],
        },
        design: { type: 'string', description: 'Design pack id or slug (e.g. sculpted-solid, editorial, liquid-glass).' },
        maturity: { type: 'string', enum: ['experimental', 'preview', 'stable', 'deprecated'] },
        verifiedOnly: { type: 'boolean', description: 'Exclude unverified community-only entries.' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_component_manifest',
    description:
      'Fetch the full declarative monok.manifest.json, AI guidance, target implementations, and independent verification records for a component.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Scoped artifact id (e.g. @monok/solid-button).' },
        version: { type: 'string', description: 'Optional exact semver version.' },
      },
      required: ['id'],
      additionalProperties: false,
    },
  },
  {
    name: 'plan_install',
    description:
      'Preview exact files, npm dependencies, native rebuild requirements, missing capabilities, and graded fallback semantics for a target platform before running monok add.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        framework: {
          type: 'string',
          enum: ['react', 'vue', 'angular', 'uni-app', 'react-native', 'wc', 'swift', 'kotlin', 'css'],
        },
        platform: {
          type: 'string',
          enum: [
            'web',
            'h5',
            'mp-weixin-webview',
            'mp-weixin-skyline',
            'mp-alipay',
            'app-vue-ios',
            'app-vue-android',
            'ios',
            'android',
          ],
        },
        renderer: { type: 'string' },
        capabilities: { type: 'array', items: { type: 'string' } },
      },
      required: ['id', 'framework', 'platform'],
      additionalProperties: false,
    },
  },
  {
    name: 'validate_manifest',
    description:
      'Validate a candidate monok.manifest.json object against @monok-ui/registry-schema (enforces MIT license, mandatory ai block, safe relative paths, and zero install scripts).',
    inputSchema: {
      type: 'object',
      properties: {
        manifest: { type: 'object', description: 'Parsed monok.manifest.json object to validate.' },
      },
      required: ['manifest'],
      additionalProperties: false,
    },
  },
  {
    name: 'compare_design_packs',
    description:
      'Summarize and compare all registered Monok UI Design Packs with artifact counts and covered frameworks.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
] as const;
