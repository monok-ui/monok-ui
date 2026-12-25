import fs from 'node:fs';
import path from 'node:path';
import type {
  MonokManifest,
  RegistryIndex,
  RegistryIndexItem,
  VerificationRecord,
  VerificationTier,
} from '../packages/registry-schema/dist/index.js';
import {
  validateManifest,
  validateRegistryIndex,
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
const manifestsDir = path.join(registryDir, 'manifests');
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
  const m: MonokManifest = validated.value;
  const defaultTier: VerificationTier = m.id.startsWith('@monok/') ? 'official' : 'community';
  const verification = verificationByArtifact.get(m.id) ?? {
    highestTier: defaultTier,
    records: [],
  };

  items.push({
    id: m.id,
    name: m.name,
    version: m.version,
    kind: m.kind,
    license: m.license,
    author: m.author,
    ...(m.designPack ? { designPack: m.designPack } : {}),
    ...(m.behaviorContract ? { behaviorContract: m.behaviorContract } : {}),
    manifestPath: `manifests/${file}`,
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
console.log(`[build-registry-index] Wrote clean UTF-8 registry/index.json & registry/llms.txt (${items.length} items).`);
