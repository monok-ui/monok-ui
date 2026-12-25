/**
 * Zero-DOM pure form validation helpers for uni-app & Mini-Program targets.
 * Safe in WeChat/Alipay/ByteDance JS runtimes and Node SSR tests.
 */

export type FieldValidatorFn<TValue = unknown, TValues extends Record<string, unknown> = Record<string, unknown>> = (
  value: TValue,
  values: TValues
) => string | boolean | null | undefined;

export interface RuleWithMessage<T> {
  value: T;
  message?: string;
}

export interface FieldValidationRule<
  TValue = unknown,
  TValues extends Record<string, unknown> = Record<string, unknown>,
> {
  /** Rejects undefined, null, empty/whitespace strings, empty arrays, and boolean false. */
  required?: boolean | string;
  /** Minimum length for strings or arrays (skipped when value is empty). */
  minLength?: number | RuleWithMessage<number>;
  /** Maximum length for strings or arrays (skipped when value is empty). */
  maxLength?: number | RuleWithMessage<number>;
  /** Regular expression test for string values (resets lastIndex for /g and /y flags). */
  pattern?: RegExp | RuleWithMessage<RegExp>;
  /** Custom validator returning an error message string, `false`, or truthy/empty when valid. */
  validator?: FieldValidatorFn<TValue, TValues>;
  /** Optional fallback message when a rule fails without a rule-specific message. */
  message?: string;
}

export type FieldValidationRules<TValues extends Record<string, unknown> = Record<string, unknown>> = {
  [K in keyof TValues]?:
    | FieldValidationRule<TValues[K], TValues>
    | ReadonlyArray<FieldValidationRule<TValues[K], TValues>>;
};

export interface FieldValidationResult {
  valid: boolean;
  error: string | null;
  errors: string[];
}

export interface FormValidationResult<TValues extends Record<string, unknown> = Record<string, unknown>> {
  valid: boolean;
  errors: Partial<Record<keyof TValues, string>>;
  firstError: { field: keyof TValues; message: string } | null;
}

function isEmptyValue(value: unknown): boolean {
  if (value === undefined || value === null || value === false) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function unwrapRule<T>(spec: T | RuleWithMessage<T>): { value: T; message?: string } {
  if (
    typeof spec === 'object' &&
    spec !== null &&
    !(spec instanceof RegExp) &&
    'value' in spec
  ) {
    return spec as RuleWithMessage<T>;
  }
  return { value: spec as T };
}

function testPattern(regex: RegExp, input: string): boolean {
  const safeRegex =
    regex.global || regex.sticky
      ? new RegExp(regex.source, regex.flags.replace(/[gy]/g, ''))
      : regex;
  return safeRegex.test(input);
}

/**
 * Validates a single field value against one rule or an ordered list of rules.
 * Evaluates every rule in order and returns the first error as `error` plus all `errors`.
 */
export function validateField<
  TValue = unknown,
  TValues extends Record<string, unknown> = Record<string, unknown>,
>(
  value: TValue,
  ruleOrRules: FieldValidationRule<TValue, TValues> | ReadonlyArray<FieldValidationRule<TValue, TValues>>,
  allValues?: TValues
): FieldValidationResult {
  const rules = Array.isArray(ruleOrRules) ? ruleOrRules : [ruleOrRules];
  const values = (allValues ?? {}) as TValues;
  const errors: string[] = [];
  const empty = isEmptyValue(value);

  for (const rule of rules) {
    if (!rule) continue;

    if (rule.required && empty) {
      const msg =
        typeof rule.required === 'string'
          ? rule.required
          : rule.message || 'This field is required';
      errors.push(msg);
      continue;
    }

    if (rule.minLength !== undefined && !empty) {
      const { value: minLen, message } = unwrapRule(rule.minLength);
      const length = typeof value === 'string' || Array.isArray(value) ? value.length : -1;
      if (length >= 0 && length < minLen) {
        errors.push(message || rule.message || `Must be at least ${minLen} characters`);
      }
    }

    if (rule.maxLength !== undefined && !empty) {
      const { value: maxLen, message } = unwrapRule(rule.maxLength);
      const length = typeof value === 'string' || Array.isArray(value) ? value.length : -1;
      if (length >= 0 && length > maxLen) {
        errors.push(message || rule.message || `Must be at most ${maxLen} characters`);
      }
    }

    if (rule.pattern !== undefined && !empty && typeof value === 'string') {
      const { value: regex, message } = unwrapRule(rule.pattern);
      if (!testPattern(regex, value)) {
        errors.push(message || rule.message || 'Invalid format');
      }
    }

    if (typeof rule.validator === 'function') {
      const result = rule.validator(value, values);
      if (typeof result === 'string' && result.trim().length > 0) {
        errors.push(result);
      } else if (result === false) {
        errors.push(rule.message || 'Invalid value');
      }
    }
  }

  return {
    valid: errors.length === 0,
    error: errors[0] ?? null,
    errors,
  };
}

/**
 * Validates every keyed field in `rules` against `values` and returns
 * a flat `errors` map alongside `valid` and `firstError`.
 */
export function validateForm<TValues extends Record<string, unknown>>(
  values: TValues,
  rules: FieldValidationRules<TValues>
): FormValidationResult<TValues> {
  const errors: Partial<Record<keyof TValues, string>> = {};
  let firstError: { field: keyof TValues; message: string } | null = null;

  for (const field of Object.keys(rules) as Array<keyof TValues>) {
    const fieldRule = rules[field];
    if (!fieldRule) continue;
    const result = validateField(values[field], fieldRule, values);
    if (!result.valid && result.error) {
      errors[field] = result.error;
      if (!firstError) {
        firstError = { field, message: result.error };
      }
    }
  }

  return {
    valid: firstError === null,
    errors,
    firstError,
  };
}
