export const REGISTRY_SCHEMA_VERSION = '1' as const;

export const ARTIFACT_KINDS = [
  'component',
  'design-pack',
  'behavior-contract',
  'native-service',
] as const;
export type ArtifactKind = (typeof ARTIFACT_KINDS)[number];

export const TARGET_FRAMEWORKS = [
  'react',
  'vue',
  'angular',
  'react-native',
  'swift',
  'kotlin',
  'css',
] as const;
export type TargetFramework = (typeof TARGET_FRAMEWORKS)[number];

export const TARGET_PLATFORMS = [
  'web',
  'ios',
  'android',
] as const;
export type TargetPlatform = (typeof TARGET_PLATFORMS)[number];

export const DISTRIBUTION_KINDS = ['source', 'package'] as const;
export type DistributionKind = (typeof DISTRIBUTION_KINDS)[number];

export const MATURITY_LEVELS = ['experimental', 'preview', 'stable', 'deprecated'] as const;
export type MaturityLevel = (typeof MATURITY_LEVELS)[number];

export const VERIFICATION_TIERS = ['community', 'verified', 'curated', 'official'] as const;
export type VerificationTier = (typeof VERIFICATION_TIERS)[number];

export const CHECK_STATUSES = ['pass', 'fail', 'skip'] as const;
export type CheckStatus = (typeof CHECK_STATUSES)[number];

export interface BehaviorContractRef {
  id: string;
  version: string;
}

export interface ManifestAiMetadata {
  summary: string;
  useWhen: string[];
  avoidWhen: string[];
  composition?: string[];
}

export interface ImplementationTarget {
  framework: TargetFramework;
  platform: TargetPlatform;
  renderer?: string;
}

export interface ManifestFileEntry {
  source: string;
  target: string;
  sha256?: string;
}

export interface ManifestPackageRef {
  name: string;
  version: string;
  subpath?: string;
}

export interface NativeCapabilitiesSpec {
  required?: string[];
  optional?: string[];
  requiresNativeRebuild?: boolean;
  fallback?: string;
}

export interface ManifestImplementation {
  id: string;
  target: ImplementationTarget;
  distribution: DistributionKind;
  maturity: MaturityLevel;
  files?: ManifestFileEntry[];
  package?: ManifestPackageRef;
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  nativeCapabilities?: NativeCapabilitiesSpec;
  features?: string[];
  /** Lines that show how to use it after an install, such as the import. */
  usage?: string[];
}

export interface MonokManifest {
  schemaVersion: '1';
  id: string;
  name: string;
  version: string;
  kind: ArtifactKind;
  license: 'MIT';
  author: string;
  repository?: string;
  behaviorContract?: BehaviorContractRef;
  designPack?: string;
  ai: ManifestAiMetadata;
  implementations: ManifestImplementation[];
}

export interface VerificationCheckResult {
  status: CheckStatus;
  detail?: string;
}

export interface VerificationRecord {
  schemaVersion: '1';
  artifactId: string;
  version: string;
  integrity: string;
  target: ImplementationTarget;
  environment: string;
  tier: VerificationTier;
  verifiedAt: string;
  checks: Record<string, VerificationCheckResult>;
}

export interface MonokProjectConfig {
  schemaVersion: '1';
  framework: TargetFramework;
  platform: TargetPlatform;
  renderer?: string;
  defaultDesignPack?: string;
  registry?: string;
  paths: {
    components: string;
    styles?: string;
  };
  capabilities?: string[];
}

export interface LockfileFileRecord {
  sha256: string;
}

export interface MonokLockEntry {
  id: string;
  implementationId: string;
  version: string;
  installedAt: string;
  target: ImplementationTarget;
  contractVersion?: string;
  distribution: DistributionKind;
  integrity: string;
  files: Record<string, LockfileFileRecord>;
}

export interface MonokLockfile {
  schemaVersion: '1';
  entries: Record<string, MonokLockEntry>;
}

export interface RegistryImplementationSummary {
  id: string;
  target: ImplementationTarget;
  distribution: DistributionKind;
  maturity: MaturityLevel;
  requiresNativeRebuild?: boolean;
  fallback?: string;
}

export interface RegistryVerificationSummary {
  highestTier: VerificationTier;
  records: string[];
}

export interface RegistryWorkItem {
  id: string;
  name: string;
  prefix: string;
  kind: WorkKind;
  version: string;
  license: 'MIT';
  category: string;
  origin: string;
  platforms: Partial<Record<WorkPlatform, MaturityLevel>>;
  dependencies?: Record<string, string>;
  manifestPath: string;
  verification: RegistryVerificationSummary;
  components: WorkComponentEntry[];
}

export interface RegistryNativeServiceItem {
  id: string;
  name: string;
  version: string;
  kind: 'native-service';
  license: 'MIT';
  author: string;
  manifestPath: string;
  ai: ManifestAiMetadata;
  implementations: RegistryImplementationSummary[];
  verification: RegistryVerificationSummary;
}

export const REGISTRY_INDEX_SCHEMA_VERSION = '2' as const;

export interface RegistryIndex {
  schemaVersion: '2';
  generatedAt: string;
  works: RegistryWorkItem[];
  nativeServices: RegistryNativeServiceItem[];
}

export interface ValidationIssue {
  path: string;
  message: string;
}

export type ValidationResult<T> =
  | { ok: true; value: T; errors: [] }
  | { ok: false; errors: ValidationIssue[] };

export const WORK_SCHEMA_VERSION = '2' as const;

export const WORK_KINDS = ['component', 'style'] as const;
export type WorkKind = (typeof WORK_KINDS)[number];

export const WORK_PLATFORMS = ['react', 'vue', 'angular', 'react-native'] as const;
export type WorkPlatform = (typeof WORK_PLATFORMS)[number];

export interface WorkComponentImport {
  package: string;
  export: string;
  subpath: string;
  styles?: string;
}

export interface WorkComponentEntry {
  name: string;
  ai: ManifestAiMetadata;
  imports: Partial<Record<WorkPlatform, WorkComponentImport>>;
}

export interface WorkManifest {
  schemaVersion: '2';
  id: string;
  name: string;
  prefix: string;
  kind: WorkKind;
  version: string;
  license: 'MIT';
  category: string;
  origin: string;
  platforms: Partial<Record<WorkPlatform, MaturityLevel>>;
  dependencies?: Record<string, string>;
  components: WorkComponentEntry[];
}
