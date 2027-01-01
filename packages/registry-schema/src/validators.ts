import {
  ARTIFACT_KINDS,
  CHECK_STATUSES,
  DISTRIBUTION_KINDS,
  MATURITY_LEVELS,
  REGISTRY_INDEX_SCHEMA_VERSION,
  REGISTRY_SCHEMA_VERSION,
  TARGET_FRAMEWORKS,
  TARGET_PLATFORMS,
  VERIFICATION_TIERS,
  WORK_KINDS,
  WORK_PLATFORMS,
  WORK_SCHEMA_VERSION,
  type ArtifactKind,
  type CheckStatus,
  type DistributionKind,
  type ImplementationTarget,
  type ManifestAiMetadata,
  type ManifestFileEntry,
  type ManifestImplementation,
  type MaturityLevel,
  type MonokLockEntry,
  type MonokLockfile,
  type MonokManifest,
  type MonokProjectConfig,
  type RegistryIndex,
  type RegistryNativeServiceItem,
  type RegistryWorkItem,
  type TargetFramework,
  type TargetPlatform,
  type ValidationIssue,
  type ValidationResult,
  type VerificationRecord,
  type VerificationTier,
  type WorkComponentEntry,
  type WorkKind,
  type WorkManifest,
  type WorkPlatform,
} from './types.js';

const KEBAB_ID_REGEX = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

const SCOPED_ID_REGEX = /^@[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/;
const SEMVER_REGEX =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;
const SHA256_HEX_REGEX = /^[a-f0-9]{64}$/;
const INTEGRITY_REGEX = /^sha256-[a-f0-9]{64}$/;

const FORBIDDEN_SUPPLY_CHAIN_KEYS = new Set([
  'installScript',
  'postinstall',
  'preinstall',
  'postInstall',
  'preInstall',
  'install',
  'scripts',
  'exec',
  'shell',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isInEnum<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

export function isSafeRelativePath(filePath: string): boolean {
  if (!isNonEmptyString(filePath)) return false;
  if (filePath.includes('\0')) return false;
  // Reject POSIX root, Windows UNC/root, drive-letter paths (e.g. C:\ or C:/)
  if (filePath.startsWith('/') || filePath.startsWith('\\') || /^[a-zA-Z]:/.test(filePath)) {
    return false;
  }
  const normalized = filePath.replace(/\\/g, '/');
  const segments = normalized.split('/');
  for (const seg of segments) {
    if (seg === '..' || seg === '') {
      return false;
    }
  }
  return true;
}

function checkForbiddenKeys(obj: Record<string, unknown>, basePath: string, errors: ValidationIssue[]): void {
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_SUPPLY_CHAIN_KEYS.has(key)) {
      errors.push({
        path: basePath ? `${basePath}.${key}` : key,
        message: `Forbidden supply-chain field "${key}" is not allowed in declarative Monok manifests.`,
      });
    }
  }
}

function validateStringRecord(
  value: unknown,
  fieldPath: string,
  errors: ValidationIssue[]
): void {
  if (!isRecord(value)) {
    errors.push({ path: fieldPath, message: 'Must be an object mapping strings to strings.' });
    return;
  }
  for (const [k, v] of Object.entries(value)) {
    if (!isNonEmptyString(k) || !isNonEmptyString(v)) {
      errors.push({ path: `${fieldPath}.${k}`, message: 'Must be a non-empty string.' });
    }
  }
}

function validateStringArray(
  value: unknown,
  fieldPath: string,
  requireNonEmpty: boolean,
  errors: ValidationIssue[]
): void {
  if (!Array.isArray(value)) {
    errors.push({ path: fieldPath, message: 'Must be an array of strings.' });
    return;
  }
  if (requireNonEmpty && value.length === 0) {
    errors.push({ path: fieldPath, message: 'Must contain at least one item.' });
  }
  value.forEach((item, index) => {
    if (!isNonEmptyString(item)) {
      errors.push({ path: `${fieldPath}[${index}]`, message: 'Must be a non-empty string.' });
    }
  });
}

function validateTarget(
  value: unknown,
  fieldPath: string,
  errors: ValidationIssue[]
): value is ImplementationTarget {
  if (!isRecord(value)) {
    errors.push({ path: fieldPath, message: 'Must be an object with framework and platform.' });
    return false;
  }
  let valid = true;
  if (!isInEnum<TargetFramework>(value['framework'], TARGET_FRAMEWORKS)) {
    errors.push({
      path: `${fieldPath}.framework`,
      message: `Must be one of: ${TARGET_FRAMEWORKS.join(', ')}.`,
    });
    valid = false;
  }
  if (!isInEnum<TargetPlatform>(value['platform'], TARGET_PLATFORMS)) {
    errors.push({
      path: `${fieldPath}.platform`,
      message: `Must be one of: ${TARGET_PLATFORMS.join(', ')}.`,
    });
    valid = false;
  }
  if (value['renderer'] !== undefined && !isNonEmptyString(value['renderer'])) {
    errors.push({ path: `${fieldPath}.renderer`, message: 'Must be a non-empty string when provided.' });
    valid = false;
  }
  return valid;
}

function validateAiMetadata(
  value: unknown,
  fieldPath: string,
  errors: ValidationIssue[]
): value is ManifestAiMetadata {
  if (!isRecord(value)) {
    errors.push({ path: fieldPath, message: 'Mandatory "ai" metadata object is missing or invalid.' });
    return false;
  }
  const before = errors.length;
  if (!isNonEmptyString(value['summary'])) {
    errors.push({ path: `${fieldPath}.summary`, message: 'Must be a non-empty string.' });
  }
  validateStringArray(value['useWhen'], `${fieldPath}.useWhen`, true, errors);
  validateStringArray(value['avoidWhen'], `${fieldPath}.avoidWhen`, true, errors);
  if (value['composition'] !== undefined) {
    validateStringArray(value['composition'], `${fieldPath}.composition`, false, errors);
  }
  return errors.length === before;
}

function validateFileEntry(
  value: unknown,
  fieldPath: string,
  errors: ValidationIssue[]
): value is ManifestFileEntry {
  if (!isRecord(value)) {
    errors.push({ path: fieldPath, message: 'File entry must be an object.' });
    return false;
  }
  const before = errors.length;
  if (typeof value['source'] !== 'string' || !isSafeRelativePath(value['source'])) {
    errors.push({
      path: `${fieldPath}.source`,
      message: 'Must be a safe relative path without ".." traversal or absolute prefixes.',
    });
  }
  if (typeof value['target'] !== 'string' || !isSafeRelativePath(value['target'])) {
    errors.push({
      path: `${fieldPath}.target`,
      message: 'Must be a safe relative path without ".." traversal or absolute prefixes.',
    });
  }
  if (value['sha256'] !== undefined) {
    if (typeof value['sha256'] !== 'string' || !SHA256_HEX_REGEX.test(value['sha256'])) {
      errors.push({
        path: `${fieldPath}.sha256`,
        message: 'Must be a 64-character lowercase hexadecimal SHA-256 digest.',
      });
    }
  }
  return errors.length === before;
}

function validateImplementation(
  value: unknown,
  fieldPath: string,
  errors: ValidationIssue[]
): value is ManifestImplementation {
  if (!isRecord(value)) {
    errors.push({ path: fieldPath, message: 'Implementation entry must be an object.' });
    return false;
  }
  const before = errors.length;
  checkForbiddenKeys(value, fieldPath, errors);

  if (!isNonEmptyString(value['id'])) {
    errors.push({ path: `${fieldPath}.id`, message: 'Must be a non-empty string.' });
  }
  validateTarget(value['target'], `${fieldPath}.target`, errors);

  const dist = value['distribution'];
  if (!isInEnum<DistributionKind>(dist, DISTRIBUTION_KINDS)) {
    errors.push({
      path: `${fieldPath}.distribution`,
      message: `Must be one of: ${DISTRIBUTION_KINDS.join(', ')}.`,
    });
  }
  if (!isInEnum<MaturityLevel>(value['maturity'], MATURITY_LEVELS)) {
    errors.push({
      path: `${fieldPath}.maturity`,
      message: `Must be one of: ${MATURITY_LEVELS.join(', ')}.`,
    });
  }

  if (value['files'] !== undefined) {
    if (!Array.isArray(value['files'])) {
      errors.push({ path: `${fieldPath}.files`, message: 'Must be an array of file entries.' });
    } else {
      value['files'].forEach((entry, idx) => validateFileEntry(entry, `${fieldPath}.files[${idx}]`, errors));
    }
  }
  if (dist === 'source' && (!Array.isArray(value['files']) || value['files'].length === 0)) {
    errors.push({
      path: `${fieldPath}.files`,
      message: `Implementations with distribution "${dist}" must declare at least one file entry.`,
    });
  }

  if (value['package'] !== undefined) {
    if (!isRecord(value['package'])) {
      errors.push({ path: `${fieldPath}.package`, message: 'Must be an object with name and version.' });
    } else {
      if (!isNonEmptyString(value['package']['name'])) {
        errors.push({ path: `${fieldPath}.package.name`, message: 'Must be a non-empty package name.' });
      }
      if (!isNonEmptyString(value['package']['version'])) {
        errors.push({ path: `${fieldPath}.package.version`, message: 'Must be a non-empty version or range.' });
      }
      if (value['package']['subpath'] !== undefined && !isNonEmptyString(value['package']['subpath'])) {
        errors.push({ path: `${fieldPath}.package.subpath`, message: 'Must be a non-empty string when provided.' });
      }
    }
  } else if (dist === 'package') {
    errors.push({
      path: `${fieldPath}.package`,
      message: 'Implementations with distribution "package" must specify a "package" reference.',
    });
  }

  if (value['dependencies'] !== undefined) {
    validateStringRecord(value['dependencies'], `${fieldPath}.dependencies`, errors);
  }
  if (value['peerDependencies'] !== undefined) {
    validateStringRecord(value['peerDependencies'], `${fieldPath}.peerDependencies`, errors);
  }

  if (value['nativeCapabilities'] !== undefined) {
    const nc = value['nativeCapabilities'];
    if (!isRecord(nc)) {
      errors.push({ path: `${fieldPath}.nativeCapabilities`, message: 'Must be an object.' });
    } else {
      if (nc['required'] !== undefined) {
        validateStringArray(nc['required'], `${fieldPath}.nativeCapabilities.required`, false, errors);
      }
      if (nc['optional'] !== undefined) {
        validateStringArray(nc['optional'], `${fieldPath}.nativeCapabilities.optional`, false, errors);
      }
      if (nc['requiresNativeRebuild'] !== undefined && typeof nc['requiresNativeRebuild'] !== 'boolean') {
        errors.push({
          path: `${fieldPath}.nativeCapabilities.requiresNativeRebuild`,
          message: 'Must be a boolean.',
        });
      }
      if (nc['fallback'] !== undefined && !isNonEmptyString(nc['fallback'])) {
        errors.push({
          path: `${fieldPath}.nativeCapabilities.fallback`,
          message: 'Must be a non-empty string when provided.',
        });
      }
    }
  }

  if (value['features'] !== undefined) {
    validateStringArray(value['features'], `${fieldPath}.features`, false, errors);
  }
  if (value['usage'] !== undefined) {
    validateStringArray(value['usage'], `${fieldPath}.usage`, false, errors);
  }

  return errors.length === before;
}

export interface ValidateManifestOptions {
  strictLicense?: boolean;
}

export function validateManifest(
  input: unknown,
  options: ValidateManifestOptions = {}
): ValidationResult<MonokManifest> {
  const strictLicense = options.strictLicense ?? true;
  const errors: ValidationIssue[] = [];

  if (!isRecord(input)) {
    return { ok: false, errors: [{ path: '$', message: 'Manifest must be a JSON object.' }] };
  }

  checkForbiddenKeys(input, '', errors);

  if (input['schemaVersion'] !== REGISTRY_SCHEMA_VERSION) {
    errors.push({ path: 'schemaVersion', message: `Must be "${REGISTRY_SCHEMA_VERSION}".` });
  }
  if (typeof input['id'] !== 'string' || !SCOPED_ID_REGEX.test(input['id'])) {
    errors.push({
      path: 'id',
      message: 'Must be a scoped lowercase identifier (e.g. "@monok/solid-button" or "@community/my-card").',
    });
  }
  if (!isNonEmptyString(input['name'])) {
    errors.push({ path: 'name', message: 'Must be a non-empty string.' });
  }
  if (typeof input['version'] !== 'string' || !SEMVER_REGEX.test(input['version'])) {
    errors.push({ path: 'version', message: 'Must be a valid semver string (e.g. "0.1.0").' });
  }
  if (!isInEnum<ArtifactKind>(input['kind'], ARTIFACT_KINDS)) {
    errors.push({ path: 'kind', message: `Must be one of: ${ARTIFACT_KINDS.join(', ')}.` });
  }
  if (strictLicense) {
    if (input['license'] !== 'MIT') {
      errors.push({
        path: 'license',
        message: 'Strict marketplace mode requires license to be strictly "MIT".',
      });
    }
  } else if (!isNonEmptyString(input['license'])) {
    errors.push({ path: 'license', message: 'Must be a non-empty SPDX license identifier.' });
  }

  if (!isNonEmptyString(input['author'])) {
    errors.push({ path: 'author', message: 'Must be a non-empty string.' });
  }
  if (input['repository'] !== undefined && !isNonEmptyString(input['repository'])) {
    errors.push({ path: 'repository', message: 'Must be a non-empty string when provided.' });
  }
  if (input['designPack'] !== undefined && !isNonEmptyString(input['designPack'])) {
    errors.push({ path: 'designPack', message: 'Must be a non-empty string when provided.' });
  }
  if (input['behaviorContract'] !== undefined) {
    const bc = input['behaviorContract'];
    if (!isRecord(bc)) {
      errors.push({ path: 'behaviorContract', message: 'Must be an object with id and version.' });
    } else {
      if (typeof bc['id'] !== 'string' || !SCOPED_ID_REGEX.test(bc['id'])) {
        errors.push({
          path: 'behaviorContract.id',
          message: 'Must be a scoped identifier (e.g. "@monok/button").',
        });
      }
      if (!isNonEmptyString(bc['version'])) {
        errors.push({ path: 'behaviorContract.version', message: 'Must be a non-empty version string.' });
      }
    }
  }

  validateAiMetadata(input['ai'], 'ai', errors);

  if (!Array.isArray(input['implementations'])) {
    errors.push({ path: 'implementations', message: 'Must be an array of implementation descriptors.' });
  } else {
    if (input['kind'] === 'component' && input['implementations'].length === 0) {
      errors.push({
        path: 'implementations',
        message: 'Component manifests must declare at least one target implementation.',
      });
    }
    const seenIds = new Set<string>();
    input['implementations'].forEach((impl, index) => {
      validateImplementation(impl, `implementations[${index}]`, errors);
      if (isRecord(impl) && typeof impl['id'] === 'string' && impl['id'].trim().length > 0) {
        if (seenIds.has(impl['id'])) {
          errors.push({
            path: `implementations[${index}].id`,
            message: `Duplicate implementation id "${impl['id']}".`,
          });
        }
        seenIds.add(impl['id']);
      }
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, value: input as unknown as MonokManifest, errors: [] };
}

export function validateVerificationRecord(input: unknown): ValidationResult<VerificationRecord> {
  const errors: ValidationIssue[] = [];
  if (!isRecord(input)) {
    return { ok: false, errors: [{ path: '$', message: 'VerificationRecord must be a JSON object.' }] };
  }

  if (input['schemaVersion'] !== REGISTRY_SCHEMA_VERSION) {
    errors.push({ path: 'schemaVersion', message: `Must be "${REGISTRY_SCHEMA_VERSION}".` });
  }
  if (typeof input['artifactId'] !== 'string' || !SCOPED_ID_REGEX.test(input['artifactId'])) {
    errors.push({ path: 'artifactId', message: 'Must be a scoped artifact id.' });
  }
  if (typeof input['version'] !== 'string' || !SEMVER_REGEX.test(input['version'])) {
    errors.push({ path: 'version', message: 'Must be a valid semver string.' });
  }
  if (typeof input['integrity'] !== 'string' || !INTEGRITY_REGEX.test(input['integrity'])) {
    errors.push({ path: 'integrity', message: 'Must match "sha256-<64 lowercase hex chars>".' });
  }
  validateTarget(input['target'], 'target', errors);
  if (!isNonEmptyString(input['environment'])) {
    errors.push({ path: 'environment', message: 'Must be a non-empty string.' });
  }
  if (!isInEnum<VerificationTier>(input['tier'], VERIFICATION_TIERS)) {
    errors.push({ path: 'tier', message: `Must be one of: ${VERIFICATION_TIERS.join(', ')}.` });
  }
  if (!isNonEmptyString(input['verifiedAt']) || Number.isNaN(Date.parse(input['verifiedAt']))) {
    errors.push({ path: 'verifiedAt', message: 'Must be a valid ISO-8601 timestamp.' });
  }
  if (!isRecord(input['checks']) || Object.keys(input['checks']).length === 0) {
    errors.push({ path: 'checks', message: 'Must be a non-empty record of check results.' });
  } else {
    for (const [checkName, result] of Object.entries(input['checks'])) {
      if (!isRecord(result)) {
        errors.push({ path: `checks.${checkName}`, message: 'Must be an object with status.' });
        continue;
      }
      if (!isInEnum<CheckStatus>(result['status'], CHECK_STATUSES)) {
        errors.push({
          path: `checks.${checkName}.status`,
          message: `Must be one of: ${CHECK_STATUSES.join(', ')}.`,
        });
      }
      if (result['detail'] !== undefined && typeof result['detail'] !== 'string') {
        errors.push({ path: `checks.${checkName}.detail`, message: 'Must be a string when provided.' });
      }
    }
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: input as unknown as VerificationRecord, errors: [] };
}

export function validateProjectConfig(input: unknown): ValidationResult<MonokProjectConfig> {
  const errors: ValidationIssue[] = [];
  if (!isRecord(input)) {
    return { ok: false, errors: [{ path: '$', message: 'monok.json must be a JSON object.' }] };
  }
  if (input['schemaVersion'] !== REGISTRY_SCHEMA_VERSION) {
    errors.push({ path: 'schemaVersion', message: `Must be "${REGISTRY_SCHEMA_VERSION}".` });
  }
  if (!isInEnum<TargetFramework>(input['framework'], TARGET_FRAMEWORKS)) {
    errors.push({ path: 'framework', message: `Must be one of: ${TARGET_FRAMEWORKS.join(', ')}.` });
  }
  if (!isInEnum<TargetPlatform>(input['platform'], TARGET_PLATFORMS)) {
    errors.push({ path: 'platform', message: `Must be one of: ${TARGET_PLATFORMS.join(', ')}.` });
  }
  if (input['renderer'] !== undefined && !isNonEmptyString(input['renderer'])) {
    errors.push({ path: 'renderer', message: 'Must be a non-empty string when provided.' });
  }
  if (input['defaultDesignPack'] !== undefined && !isNonEmptyString(input['defaultDesignPack'])) {
    errors.push({ path: 'defaultDesignPack', message: 'Must be a non-empty string when provided.' });
  }
  if (input['registry'] !== undefined && !isNonEmptyString(input['registry'])) {
    errors.push({ path: 'registry', message: 'Must be a non-empty string when provided.' });
  }
  if (!isRecord(input['paths'])) {
    errors.push({ path: 'paths', message: 'Must be an object with at least "components".' });
  } else {
    if (typeof input['paths']['components'] !== 'string' || !isSafeRelativePath(input['paths']['components'])) {
      errors.push({ path: 'paths.components', message: 'Must be a safe relative directory path.' });
    }
    if (
      input['paths']['styles'] !== undefined &&
      (typeof input['paths']['styles'] !== 'string' || !isSafeRelativePath(input['paths']['styles']))
    ) {
      errors.push({ path: 'paths.styles', message: 'Must be a safe relative directory path.' });
    }
  }
  if (input['capabilities'] !== undefined) {
    validateStringArray(input['capabilities'], 'capabilities', false, errors);
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: input as unknown as MonokProjectConfig, errors: [] };
}

export function validateLockfile(input: unknown): ValidationResult<MonokLockfile> {
  const errors: ValidationIssue[] = [];
  if (!isRecord(input)) {
    return { ok: false, errors: [{ path: '$', message: 'monok.lock must be a JSON object.' }] };
  }
  if (input['schemaVersion'] !== REGISTRY_SCHEMA_VERSION) {
    errors.push({ path: 'schemaVersion', message: `Must be "${REGISTRY_SCHEMA_VERSION}".` });
  }
  if (!isRecord(input['entries'])) {
    errors.push({ path: 'entries', message: 'Must be a map of installed artifact entries.' });
  } else {
    for (const [key, entry] of Object.entries(input['entries'])) {
      const p = `entries["${key}"]`;
      if (!isRecord(entry)) {
        errors.push({ path: p, message: 'Entry must be an object.' });
        continue;
      }
      const validId =
        typeof entry['id'] === 'string' &&
        (SCOPED_ID_REGEX.test(entry['id']) ||
          KEBAB_ID_REGEX.test(entry['id']) ||
          /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(entry['id']));
      if (!validId) {
        errors.push({ path: `${p}.id`, message: 'Must be a valid work id, style/component id, or scoped artifact id.' });
      }
      if (!isNonEmptyString(entry['implementationId'])) {
        errors.push({ path: `${p}.implementationId`, message: 'Must be a non-empty string.' });
      }
      if (typeof entry['version'] !== 'string' || !SEMVER_REGEX.test(entry['version'])) {
        errors.push({ path: `${p}.version`, message: 'Must be a valid semver string.' });
      }
      if (!isNonEmptyString(entry['installedAt']) || Number.isNaN(Date.parse(entry['installedAt']))) {
        errors.push({ path: `${p}.installedAt`, message: 'Must be a valid ISO-8601 timestamp.' });
      }
      validateTarget(entry['target'], `${p}.target`, errors);
      if (entry['contractVersion'] !== undefined && !isNonEmptyString(entry['contractVersion'])) {
        errors.push({ path: `${p}.contractVersion`, message: 'Must be a non-empty string when provided.' });
      }
      if (!isInEnum<DistributionKind>(entry['distribution'], DISTRIBUTION_KINDS)) {
        errors.push({ path: `${p}.distribution`, message: `Must be one of: ${DISTRIBUTION_KINDS.join(', ')}.` });
      }
      if (typeof entry['integrity'] !== 'string' || !INTEGRITY_REGEX.test(entry['integrity'])) {
        errors.push({ path: `${p}.integrity`, message: 'Must match "sha256-<64 lowercase hex chars>".' });
      }
      if (!isRecord(entry['files'])) {
        errors.push({ path: `${p}.files`, message: 'Must be an object mapping file paths to { sha256 }.' });
      } else {
        for (const [relPath, fileRec] of Object.entries(entry['files'])) {
          if (!isSafeRelativePath(relPath)) {
            errors.push({ path: `${p}.files["${relPath}"]`, message: 'File path must be a safe relative path.' });
          }
          if (!isRecord(fileRec) || typeof fileRec['sha256'] !== 'string' || !SHA256_HEX_REGEX.test(fileRec['sha256'])) {
            errors.push({
              path: `${p}.files["${relPath}"].sha256`,
              message: 'Must be a 64-character lowercase hexadecimal SHA-256 digest.',
            });
          }
        }
      }
      // Keep type checker aware of MonokLockEntry shape
      void (entry as unknown as MonokLockEntry);
    }
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: input as unknown as MonokLockfile, errors: [] };
}

export function validateRegistryIndex(input: unknown): ValidationResult<RegistryIndex> {
  const errors: ValidationIssue[] = [];
  if (!isRecord(input)) {
    return { ok: false, errors: [{ path: '$', message: 'Registry index must be a JSON object.' }] };
  }
  if (input['schemaVersion'] !== REGISTRY_INDEX_SCHEMA_VERSION) {
    errors.push({ path: 'schemaVersion', message: `Must be "${REGISTRY_INDEX_SCHEMA_VERSION}".` });
  }
  if (!isNonEmptyString(input['generatedAt']) || Number.isNaN(Date.parse(input['generatedAt']))) {
    errors.push({ path: 'generatedAt', message: 'Must be a valid ISO-8601 timestamp.' });
  }
  if (!Array.isArray(input['works'])) {
    errors.push({ path: 'works', message: 'Must be an array of registry work items.' });
  } else {
    input['works'].forEach((item, idx) => {
      const p = `works[${idx}]`;
      if (!isRecord(item)) {
        errors.push({ path: p, message: 'Work item must be an object.' });
        return;
      }
      if (typeof item['id'] !== 'string' || !KEBAB_ID_REGEX.test(item['id'])) {
        errors.push({ path: `${p}.id`, message: 'Must be a lowercase kebab-case id.' });
      }
      if (!isNonEmptyString(item['name'])) {
        errors.push({ path: `${p}.name`, message: 'Must be a non-empty string.' });
      }
      if (typeof item['prefix'] !== 'string' || !KEBAB_ID_REGEX.test(item['prefix'])) {
        errors.push({ path: `${p}.prefix`, message: 'Must be a lowercase kebab-case prefix.' });
      }
      if (!isInEnum<WorkKind>(item['kind'], WORK_KINDS)) {
        errors.push({ path: `${p}.kind`, message: `Must be one of: ${WORK_KINDS.join(', ')}.` });
      }
      if (typeof item['version'] !== 'string' || !SEMVER_REGEX.test(item['version'])) {
        errors.push({ path: `${p}.version`, message: 'Must be a valid semver string.' });
      }
      if (item['license'] !== 'MIT') {
        errors.push({ path: `${p}.license`, message: 'Must be "MIT".' });
      }
      if (typeof item['manifestPath'] !== 'string' || !isSafeRelativePath(item['manifestPath'])) {
        errors.push({ path: `${p}.manifestPath`, message: 'Must be a safe relative path.' });
      }
      if (!isRecord(item['platforms']) || Object.keys(item['platforms']).length === 0) {
        errors.push({ path: `${p}.platforms`, message: 'Must be a non-empty platform maturity map.' });
      }
      if (!Array.isArray(item['components']) || item['components'].length === 0) {
        errors.push({ path: `${p}.components`, message: 'Must be a non-empty array of components.' });
      }
      if (!isRecord(item['verification'])) {
        errors.push({ path: `${p}.verification`, message: 'Must be an object with highestTier and records.' });
      } else {
        if (!isInEnum<VerificationTier>(item['verification']['highestTier'], VERIFICATION_TIERS)) {
          errors.push({
            path: `${p}.verification.highestTier`,
            message: `Must be one of: ${VERIFICATION_TIERS.join(', ')}.`,
          });
        }
        validateStringArray(item['verification']['records'], `${p}.verification.records`, false, errors);
      }
      void (item as unknown as RegistryWorkItem);
    });
  }

  if (!Array.isArray(input['nativeServices'])) {
    errors.push({ path: 'nativeServices', message: 'Must be an array of native service items.' });
  } else {
    input['nativeServices'].forEach((item, idx) => {
      const p = `nativeServices[${idx}]`;
      if (!isRecord(item)) {
        errors.push({ path: p, message: 'Native service item must be an object.' });
        return;
      }
      if (typeof item['id'] !== 'string' || !SCOPED_ID_REGEX.test(item['id'])) {
        errors.push({ path: `${p}.id`, message: 'Must be a scoped id.' });
      }
      if (item['kind'] !== 'native-service') {
        errors.push({ path: `${p}.kind`, message: 'Must be "native-service".' });
      }
      if (item['license'] !== 'MIT') {
        errors.push({ path: `${p}.license`, message: 'Must be "MIT".' });
      }
      if (typeof item['manifestPath'] !== 'string' || !isSafeRelativePath(item['manifestPath'])) {
        errors.push({ path: `${p}.manifestPath`, message: 'Must be a safe relative path.' });
      }
      validateAiMetadata(item['ai'], `${p}.ai`, errors);
      if (!Array.isArray(item['implementations'])) {
        errors.push({ path: `${p}.implementations`, message: 'Must be an array.' });
      }
      void (item as unknown as RegistryNativeServiceItem);
    });
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: input as unknown as RegistryIndex, errors: [] };
}

export function validateAnyManifest(
  input: unknown,
  options: ValidateManifestOptions = {}
): ValidationResult<WorkManifest | MonokManifest> {
  if (isRecord(input) && input['schemaVersion'] === WORK_SCHEMA_VERSION) {
    return validateWorkManifest(input, options);
  }
  return validateManifest(input, options);
}

export function validateWorkManifest(
  input: unknown,
  options: ValidateManifestOptions = {}
): ValidationResult<WorkManifest> {
  const strictLicense = options.strictLicense ?? true;
  const errors: ValidationIssue[] = [];

  if (!isRecord(input)) {
    return { ok: false, errors: [{ path: '$', message: 'Work manifest must be a JSON object.' }] };
  }

  checkForbiddenKeys(input, '', errors);

  if (input['schemaVersion'] !== WORK_SCHEMA_VERSION) {
    errors.push({ path: 'schemaVersion', message: `Must be "${WORK_SCHEMA_VERSION}".` });
  }
  if (typeof input['id'] !== 'string' || !KEBAB_ID_REGEX.test(input['id'])) {
    errors.push({
      path: 'id',
      message: 'Must be a lowercase kebab-case identifier (e.g. "player-card" or "liquid-glass").',
    });
  }
  if (!isNonEmptyString(input['name'])) {
    errors.push({ path: 'name', message: 'Must be a non-empty string.' });
  }
  if (typeof input['prefix'] !== 'string' || !KEBAB_ID_REGEX.test(input['prefix'])) {
    errors.push({
      path: 'prefix',
      message: 'Must be a lowercase kebab-case prefix (e.g. "player-card" or "glass").',
    });
  }
  if (!isInEnum<WorkKind>(input['kind'], WORK_KINDS)) {
    errors.push({ path: 'kind', message: `Must be one of: ${WORK_KINDS.join(', ')}.` });
  }
  if (typeof input['version'] !== 'string' || !SEMVER_REGEX.test(input['version'])) {
    errors.push({ path: 'version', message: 'Must be a valid semver string (e.g. "0.1.0").' });
  }
  if (strictLicense) {
    if (input['license'] !== 'MIT') {
      errors.push({
        path: 'license',
        message: 'Strict marketplace mode requires license to be strictly "MIT".',
      });
    }
  } else if (!isNonEmptyString(input['license'])) {
    errors.push({ path: 'license', message: 'Must be a non-empty SPDX license identifier.' });
  }
  if (!isNonEmptyString(input['category'])) {
    errors.push({ path: 'category', message: 'Must be a non-empty string.' });
  }
  if (!isNonEmptyString(input['origin'])) {
    errors.push({ path: 'origin', message: 'Must be a non-empty string.' });
  }

  const declaredPlatforms = new Set<string>();
  if (!isRecord(input['platforms']) || Object.keys(input['platforms']).length === 0) {
    errors.push({ path: 'platforms', message: 'Must be a non-empty map of platform to maturity.' });
  } else {
    for (const [platform, maturity] of Object.entries(input['platforms'])) {
      if (!isInEnum<WorkPlatform>(platform, WORK_PLATFORMS)) {
        errors.push({
          path: `platforms.${platform}`,
          message: `Unknown platform "${platform}". Must be one of: ${WORK_PLATFORMS.join(', ')}.`,
        });
      }
      if (!isInEnum<MaturityLevel>(maturity, MATURITY_LEVELS)) {
        errors.push({
          path: `platforms.${platform}`,
          message: `Must be one of: ${MATURITY_LEVELS.join(', ')}.`,
        });
      }
      declaredPlatforms.add(platform);
    }
  }

  if (input['dependencies'] !== undefined) {
    validateStringRecord(input['dependencies'], 'dependencies', errors);
  }

  if (!Array.isArray(input['components']) || input['components'].length === 0) {
    errors.push({ path: 'components', message: 'Must be a non-empty array of component entries.' });
  } else {
    if (input['kind'] === 'component' && input['components'].length !== 1) {
      errors.push({
        path: 'components',
        message: 'Feature component manifests must declare exactly one component entry.',
      });
    }
    const seenNames = new Set<string>();
    input['components'].forEach((entry, index) => {
      const p = `components[${index}]`;
      if (!isRecord(entry)) {
        errors.push({ path: p, message: 'Component entry must be an object.' });
        return;
      }
      if (!isNonEmptyString(entry['name'])) {
        errors.push({ path: `${p}.name`, message: 'Must be a non-empty string.' });
      } else if (seenNames.has(entry['name'])) {
        errors.push({ path: `${p}.name`, message: `Duplicate component name "${entry['name']}".` });
      } else {
        seenNames.add(entry['name']);
      }
      validateAiMetadata(entry['ai'], `${p}.ai`, errors);
      if (!isRecord(entry['imports']) || Object.keys(entry['imports']).length === 0) {
        errors.push({ path: `${p}.imports`, message: 'Must be a non-empty map of platform imports.' });
      } else {
        for (const [platform, imp] of Object.entries(entry['imports'])) {
          const ip = `${p}.imports.${platform}`;
          if (!isInEnum<WorkPlatform>(platform, WORK_PLATFORMS)) {
            errors.push({ path: ip, message: `Unknown platform "${platform}".` });
          } else if (declaredPlatforms.size > 0 && !declaredPlatforms.has(platform)) {
            errors.push({ path: ip, message: `Platform "${platform}" is not declared in "platforms".` });
          }
          if (!isRecord(imp)) {
            errors.push({ path: ip, message: 'Import descriptor must be an object.' });
            continue;
          }
          if (!isNonEmptyString(imp['package'])) {
            errors.push({ path: `${ip}.package`, message: 'Must be a non-empty package name.' });
          }
          if (!isNonEmptyString(imp['export'])) {
            errors.push({ path: `${ip}.export`, message: 'Must be a non-empty export identifier.' });
          }
          if (!isNonEmptyString(imp['subpath'])) {
            errors.push({ path: `${ip}.subpath`, message: 'Must be a non-empty export subpath.' });
          }
          if (imp['styles'] !== undefined && !isNonEmptyString(imp['styles'])) {
            errors.push({ path: `${ip}.styles`, message: 'Must be a non-empty stylesheet specifier when provided.' });
          }
        }
      }
      void (entry as unknown as WorkComponentEntry);
    });
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: input as unknown as WorkManifest, errors: [] };
}
