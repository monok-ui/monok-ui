import fs from 'node:fs';
import path from 'node:path';
import type {
  ManifestImplementation,
  MonokManifest,
  RegistryIndex,
  RegistryIndexItem,
  VerificationRecord,
  VerificationTier,
  WorkComponentEntry,
  WorkManifest,
  WorkPlatform,
} from '../packages/registry-schema/dist/index.js';
import {
  validateManifest,
  validateRegistryIndex,
  validateWorkManifest,
} from '../packages/registry-schema/dist/index.js';
import { generateLlmsTxt } from '../packages/mcp/dist/llms-txt.js';

const TIER_RANK: Record<VerificationTier, number> = {
  community: 1,
  verified: 2,
  curated: 3,
  official: 4,
};

const PLATFORM_PEERS: Record<WorkPlatform, Record<string, string>> = {
  react: { react: '>=18.0.0', 'react-dom': '>=18.0.0' },
  vue: { vue: '>=3.5.0' },
  angular: { '@angular/common': '>=17.1.0', '@angular/core': '>=17.1.0', '@angular/forms': '>=17.1.0' },
  'react-native': { react: '>=18.0.0', 'react-native': '>=0.79.0' },
};

function toV1Manifest(work: WorkManifest, comp: WorkComponentEntry, id: string): MonokManifest {
  const versionRange = `^${work.version}`;
  const implementations: ManifestImplementation[] = [];

  for (const [rawPlatform, imp] of Object.entries(comp.imports)) {
    if (!imp) continue;
    const platform = rawPlatform as WorkPlatform;
    const maturity = work.platforms[platform] ?? 'experimental';
    const importFrom = imp.subpath === '.' ? imp.package : `${imp.package}/${imp.subpath.replace(/^\.\//, '')}`;
    const usage = [`import { ${imp.export} } from '${importFrom}';`];
    if (imp.styles) {
      usage.push(`import '${imp.styles}';`);
    }
    const targets =
      platform === 'react-native'
        ? (['ios', 'android'] as const)
        : (['web'] as const);

    for (const osTarget of targets) {
      implementations.push({
        id: `${platform}-${osTarget}`,
        target: { framework: platform, platform: osTarget },
        distribution: 'package',
        maturity,
        package: {
          name: imp.package,
          version: versionRange,
          subpath: imp.subpath,
        },
        peerDependencies: PLATFORM_PEERS[platform],
        usage,
      });
    }
  }

  return {
    schemaVersion: '1',
    id,
    name: work.kind === 'component' ? work.name : `${work.name} ${comp.name}`,
    version: work.version,
    kind: 'component',
    license: work.license,
    author: 'Monok UI Core Team',
    repository: 'https://github.com/monok-ui/monok-ui',
    ai: comp.ai,
    implementations,
  };
}

function toIndexItem(m: MonokManifest, manifestPath: string, verificationByArtifact: Map<string, { highestTier: VerificationTier; records: string[] }>): RegistryIndexItem {
  const defaultTier: VerificationTier = m.id.startsWith('@monok/') ? 'official' : 'community';
  const verification = verificationByArtifact.get(m.id) ?? {
    highestTier: defaultTier,
    records: [],
  };

  return {
    id: m.id,
    name: m.name,
    version: m.version,
    kind: m.kind,
    license: m.license,
    author: m.author,
    ...(m.designPack ? { designPack: m.designPack } : {}),
    ...(m.behaviorContract ? { behaviorContract: m.behaviorContract } : {}),
    manifestPath,
    ai: m.ai,
    implementations: m.implementations.map((impl) => ({
      id: impl.id,
      target: impl.target,
      distribution: impl.distribution,
      maturity: impl.maturity,
      ...(impl.nativeCapabilities?.requiresNativeRebuild !== undefined
        ? { requiresNativeRebuild: impl.nativeCapabilities.requiresNativeRebuild }
        : {}),
      ...(impl.nativeCapabilities?.fallback ? { fallback: impl.nativeCapabilities.fallback } : {}),
    })),
    verification,
  };
}

const rootDir = process.cwd();
const registryDir = path.join(rootDir, 'registry');
const manifestsDir = path.join(registryDir, 'manifests');
const worksCompatDir = path.join(registryDir, 'works');
const verificationsDir = path.join(registryDir, 'verifications');

const verificationByArtifact = new Map<string, { highestTier: VerificationTier; records: string[] }>();
if (fs.existsSync(verificationsDir)) {
  for (const file of fs.readdirSync(verificationsDir).sort()) {
    if (!file.endsWith('.json')) continue;
    const rec = JSON.parse(fs.readFileSync(path.join(verificationsDir, file), 'utf8')) as VerificationRecord;
    const rel = `verifications/${file}`;
    const existing = verificationByArtifact.get(rec.artifactId);
    if (!existing) {
      verificationByArtifact.set(rec.artifactId, { highestTier: rec.tier, records: [rel] });
    } else {
      existing.records.push(rel);
      if (TIER_RANK[rec.tier] > TIER_RANK[existing.highestTier]) {
        existing.highestTier = rec.tier;
      }
    }
  }
}

const manifestFiles = fs.readdirSync(manifestsDir).filter((f) => f.endsWith('.json')).sort();
const items: RegistryIndexItem[] = [];

for (const file of manifestFiles) {
  const raw = JSON.parse(fs.readFileSync(path.join(manifestsDir, file), 'utf8')) as unknown;
  const validated = validateManifest(raw);
  if (!validated.ok) {
    throw new Error(`Invalid manifest ${file}: ${JSON.stringify(validated.errors)}`);
  }
  items.push(toIndexItem(validated.value, `manifests/${file}`, verificationByArtifact));
}

// Convert schema v2 work manifests from components/* and styles/* into v1-compatible registry entries.
fs.rmSync(worksCompatDir, { recursive: true, force: true });
let workCount = 0;
for (const container of ['components', 'styles'] as const) {
  const containerDir = path.join(rootDir, container);
  if (!fs.existsSync(containerDir)) continue;
  for (const entry of fs.readdirSync(containerDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const manifestFile = path.join(containerDir, entry.name, 'manifest.json');
    if (!fs.existsSync(manifestFile)) continue;
    const raw = JSON.parse(fs.readFileSync(manifestFile, 'utf8')) as unknown;
    const validated = validateWorkManifest(raw);
    if (!validated.ok) {
      throw new Error(`Invalid work manifest ${container}/${entry.name}/manifest.json: ${JSON.stringify(validated.errors)}`);
    }
    const work = validated.value;
    fs.mkdirSync(worksCompatDir, { recursive: true });
    for (const comp of work.components) {
      const slug =
        work.kind === 'component'
          ? work.id
          : `${work.prefix}-${comp.name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`;
      const id = `@monok/${slug}`;
      const v1 = toV1Manifest(work, comp, id);
      const validV1 = validateManifest(v1);
      if (!validV1.ok) {
        throw new Error(`Converted manifest for ${id} is invalid: ${JSON.stringify(validV1.errors)}`);
      }
      const compatFile = `${slug}.manifest.json`;
      fs.writeFileSync(path.join(worksCompatDir, compatFile), JSON.stringify(validV1.value, null, 2) + '\n', 'utf8');
      items.push(toIndexItem(validV1.value, `works/${compatFile}`, verificationByArtifact));
      workCount += 1;
    }
  }
}

items.sort((a, b) => a.id.localeCompare(b.id));

const index: RegistryIndex = {
  schemaVersion: '1',
  generatedAt: '2026-12-26T00:00:00.000Z',
  items,
};

const indexValidation = validateRegistryIndex(index);
if (!indexValidation.ok) {
  throw new Error(`Generated registry index invalid: ${JSON.stringify(indexValidation.errors)}`);
}

fs.writeFileSync(path.join(registryDir, 'index.json'), JSON.stringify(index, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(registryDir, 'llms.txt'), generateLlmsTxt(index), 'utf8');
console.log(
  `[build-registry-index] Wrote clean UTF-8 registry/index.json & registry/llms.txt (${items.length} items, ${workCount} from works).`
);
