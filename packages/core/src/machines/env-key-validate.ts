/**
 * Zero-DOM ES2022 POSIX environment-variable key validator with high-impact key warnings.
 */

const POSIX_ENV_KEY_RE = /^[A-Z_][A-Z0-9_]*$/;

const RISKY_ENV_KEYS = new Set([
  'PATH',
  'HOME',
  'LD_PRELOAD',
  'LD_LIBRARY_PATH',
  'DYLD_INSERT_LIBRARIES',
  'NODE_OPTIONS',
  'SHELL',
]);

export interface EnvKeyValidation {
  readonly isValid: boolean;
  readonly normalizedKey: string;
  readonly isRisky: boolean;
  readonly reason: 'empty' | 'too_long' | 'invalid_syntax' | null;
}

export function validateEnvKey(raw: string, maxLength = 128): EnvKeyValidation {
  const key = raw.trim();
  const cap = Number.isFinite(maxLength) && maxLength >= 1 ? Math.floor(maxLength) : 128;
  if (key.length === 0) {
    return { isValid: false, normalizedKey: '', isRisky: false, reason: 'empty' };
  }
  if (key.length > cap) {
    return { isValid: false, normalizedKey: key, isRisky: false, reason: 'too_long' };
  }
  if (!POSIX_ENV_KEY_RE.test(key)) {
    return { isValid: false, normalizedKey: key, isRisky: false, reason: 'invalid_syntax' };
  }
  return {
    isValid: true,
    normalizedKey: key,
    isRisky: RISKY_ENV_KEYS.has(key),
    reason: null,
  };
}
