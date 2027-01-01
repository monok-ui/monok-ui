import fs from 'node:fs';
import path from 'node:path';
import type {
  RegistryIndex,
  RegistryNativeServiceItem,
  RegistryWorkItem,
  VerificationRecord,
  VerificationTier,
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

const rootDir = process.cwd();
const registryDir = path.join(rootDir, 'registry');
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

const works: RegistryWorkItem[] = [];
for (const container of ['styles', 'components'] as const) {
  const containerDir = path.join(rootDir, container);
  if (!fs.existsSync(containerDir)) continue;
  for (const entry of fs.readdirSync(containerDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(containerDir, entry.name);
    const hasPkg = fs.existsSync(path.join(dir, 'package.json'));
    const manifestFile = path.join(dir, 'manifest.json');
    const hasManifest = fs.existsSync(manifestFile);

    if (!hasPkg && !hasManifest) {
      // Unfinished source material (e.g. styles/nocturne, styles/editorial).
      continue;
    }
    if (hasPkg !== hasManifest) {
      throw new Error(
        `Incomplete work folder ${container}/${entry.name}: must have both package.json and manifest.json, or neither.`
      );
    }

    const raw = JSON.parse(fs.readFileSync(manifestFile, 'utf8')) as unknown;
    const validated = validateWorkManifest(raw);
    if (!validated.ok) {
      throw new Error(`Invalid work manifest ${container}/${entry.name}/manifest.json: ${JSON.stringify(validated.errors)}`);
    }
    const work = validated.value;
    const verification = verificationByArtifact.get(work.id) ?? {
      highestTier: 'official' as VerificationTier,
      records: [],
    };
    works.push({
      id: work.id,
      name: work.name,
      prefix: work.prefix,
      kind: work.kind,
      version: work.version,
      license: work.license,
      category: work.category,
      origin: work.origin,
      platforms: work.platforms,
      ...(work.dependencies ? { dependencies: work.dependencies } : {}),
      manifestPath: `${container}/${entry.name}/manifest.json`,
      verification,
      components: work.components,
    });
  }
}

works.sort((a, b) => a.id.localeCompare(b.id));

const nativeServices: RegistryNativeServiceItem[] = [];
const nativeManifestFile = path.join(rootDir, 'native', 'manifest.json');
if (fs.existsSync(nativeManifestFile)) {
  const raw = JSON.parse(fs.readFileSync(nativeManifestFile, 'utf8')) as unknown;
  const validated = validateManifest(raw);
  if (!validated.ok) {
    throw new Error(`Invalid native manifest native/manifest.json: ${JSON.stringify(validated.errors)}`);
  }
  const m = validated.value;
  if (m.kind !== 'native-service') {
    throw new Error(`native/manifest.json must have kind "native-service", got "${m.kind}".`);
  }
  const verification = verificationByArtifact.get(m.id) ?? {
    highestTier: 'official' as VerificationTier,
    records: [],
  };
  nativeServices.push({
    id: m.id,
    name: m.name,
    version: m.version,
    kind: 'native-service',
    license: m.license,
    author: m.author,
    manifestPath: 'native/manifest.json',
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
  });
}

const index: RegistryIndex = {
  schemaVersion: '2',
  generatedAt: '2027-01-02T00:00:00.000Z',
  works,
  nativeServices,
};

const indexValidation = validateRegistryIndex(index);
if (!indexValidation.ok) {
  throw new Error(`Generated registry index invalid: ${JSON.stringify(indexValidation.errors)}`);
}

const totalComponents = works.reduce((acc, w) => acc + w.components.length, 0);
fs.writeFileSync(path.join(registryDir, 'index.json'), JSON.stringify(index, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(registryDir, 'llms.txt'), generateLlmsTxt(index), 'utf8');
console.log(
  `[build-registry-index] Wrote registry/index.json & registry/llms.txt (${works.length} works, ${totalComponents} components, ${nativeServices.length} native service(s)).`
);
