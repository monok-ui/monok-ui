import type { MeterInput } from './meter.js';

export type PasswordStrengthLevel =
  | 'very-weak'
  | 'weak'
  | 'fair'
  | 'strong'
  | 'very-strong';

export interface PasswordChecks {
  minLength: boolean;
  hasLower: boolean;
  hasUpper: boolean;
  hasDigit: boolean;
  hasSymbol: boolean;
  notCommon: boolean;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  level: PasswordStrengthLevel;
  checks: PasswordChecks;
  /** Ready to spread directly into `@monok-ui/core` `computeMeterState` or `<Meter />`. */
  meterInput: MeterInput;
}

const COMMON_PASSWORDS = new Set([
  '123456',
  '12345678',
  '123456789',
  'password',
  'password1',
  'qwerty',
  'qwerty123',
  'abc123',
  'letmein',
  'admin',
  'welcome',
  'iloveyou',
  '000000',
  '111111',
]);

/**
 * Pure zero-DOM password strength evaluator projecting straight into WHATWG `Meter`.
 */
export function evaluatePasswordStrength(
  password: string,
  minLength = 8
): PasswordStrengthResult {
  const safeMin = Number.isFinite(minLength) ? Math.max(4, Math.floor(minLength)) : 8;
  const trimmed = password.trim();
  const checks: PasswordChecks = {
    minLength: password.length >= safeMin,
    hasLower: /[a-z]/.test(password),
    hasUpper: /[A-Z]/.test(password),
    hasDigit: /\d/.test(password),
    hasSymbol: /[^a-zA-Z0-9]/.test(password),
    notCommon: trimmed.length > 0 && !COMMON_PASSWORDS.has(trimmed.toLowerCase()),
  };

  if (password.length === 0) {
    return {
      score: 0,
      level: 'very-weak',
      checks,
      meterInput: { value: 0, min: 0, max: 100, low: 25, high: 75, optimum: 100 },
    };
  }

  let points = 0;
  if (checks.minLength) points += 1;
  if (password.length >= 12) points += 1;
  if (checks.hasLower && checks.hasUpper) points += 1;
  if (checks.hasDigit) points += 1;
  if (checks.hasSymbol) points += 1;
  if (!checks.notCommon) points = Math.min(points, 1);

  const score = Math.min(4, Math.max(0, points >= 5 ? 4 : points)) as 0 | 1 | 2 | 3 | 4;
  const levels: PasswordStrengthLevel[] = [
    'very-weak',
    'weak',
    'fair',
    'strong',
    'very-strong',
  ];

  return {
    score,
    level: levels[score]!,
    checks,
    meterInput: {
      value: score * 25,
      min: 0,
      max: 100,
      low: 25,
      high: 75,
      optimum: 100,
    },
  };
}
