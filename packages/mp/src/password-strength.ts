export type MpPasswordStrengthLevel =
  | 'very-weak'
  | 'weak'
  | 'fair'
  | 'strong'
  | 'very-strong';

export interface MpPasswordStrengthChecks {
  minLength: boolean;
  hasLower: boolean;
  hasUpper: boolean;
  hasDigit: boolean;
  hasSymbol: boolean;
  notCommon: boolean;
}

export interface MpPasswordStrengthMeterInput {
  value: number;
  min: number;
  max: number;
  low: number;
  high: number;
  optimum: number;
}

export interface MpPasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  level: MpPasswordStrengthLevel;
  label: string;
  percent: number;
  checks: MpPasswordStrengthChecks;
  /** Ready to pass directly into `@monok-ui/core` `computeMeterState` or `<mk-meter />`. */
  meterInput: MpPasswordStrengthMeterInput;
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

const LEVELS: readonly MpPasswordStrengthLevel[] = [
  'very-weak',
  'weak',
  'fair',
  'strong',
  'very-strong',
];

const LEVEL_LABELS: Record<MpPasswordStrengthLevel, string> = {
  'very-weak': 'Very weak',
  weak: 'Weak',
  fair: 'Fair',
  strong: 'Strong',
  'very-strong': 'Very strong',
};

/**
 * Pure zero-DOM ES2022 password strength evaluator safe for uni-app and
 * WeChat Mini-Program runtimes. Scores passwords `0..4`, caps common
 * passwords at `1`, and projects directly into meter inputs.
 */
export function evaluateMpPasswordStrength(
  password: string,
  minLength = 8
): MpPasswordStrengthResult {
  const safeMin = Number.isFinite(minLength) ? Math.max(4, Math.floor(minLength)) : 8;
  const trimmed = password.trim();
  const checks: MpPasswordStrengthChecks = {
    minLength: password.length >= safeMin,
    hasLower: /[a-z]/.test(password),
    hasUpper: /[A-Z]/.test(password),
    hasDigit: /\d/.test(password),
    hasSymbol: /[^a-zA-Z0-9]/.test(password),
    notCommon: trimmed.length > 0 && !COMMON_PASSWORDS.has(trimmed.toLowerCase()),
  };

  if (password.length === 0) {
    const level: MpPasswordStrengthLevel = 'very-weak';
    return {
      score: 0,
      level,
      label: LEVEL_LABELS[level],
      percent: 0,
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
  const level = LEVELS[score]!;
  const percent = score * 25;

  return {
    score,
    level,
    label: LEVEL_LABELS[level],
    percent,
    checks,
    meterInput: {
      value: percent,
      min: 0,
      max: 100,
      low: 25,
      high: 75,
      optimum: 100,
    },
  };
}
