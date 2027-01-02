import type { Messages } from '../../../shared/messages.js';
import type { RuleObject, RuleType } from './types.js';

// ============================================
// Type validation helpers
// ============================================

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const URL_RE = /^(https?:\/\/)[^\s/$.?#].[^\s]*$/i;

function checkType(value: unknown, type: RuleType): boolean {
    switch (type) {
        case 'string':
            return typeof value === 'string';
        case 'number': {
            // Strings from inputs are also validated as numbers (numeric literals).
            if (typeof value === 'number') return !Number.isNaN(value);
            if (typeof value === 'string') {
                const n = Number(value);
                return value.trim() !== '' && !Number.isNaN(n);
            }
            return false;
        }
        case 'boolean':
            return typeof value === 'boolean';
        case 'integer': {
            // Validate numeric strings as integers.
            if (typeof value === 'number') return Number.isInteger(value);
            if (typeof value === 'string') {
                if (value.trim() === '') return false;
                const n = Number(value);
                return !Number.isNaN(n) && Number.isInteger(n);
            }
            return false;
        }
        case 'float': {
            if (typeof value === 'number') return !Number.isInteger(value);
            if (typeof value === 'string') {
                const n = Number(value);
                return !Number.isNaN(n) && !Number.isInteger(n);
            }
            return false;
        }
        case 'array':
            return Array.isArray(value);
        case 'object':
            return (
                value !== null &&
                typeof value === 'object' &&
                !Array.isArray(value) &&
                !(value instanceof Date) &&
                !(value instanceof RegExp)
            );
        case 'email':
            return typeof value === 'string' && EMAIL_RE.test(value);
        case 'url':
            return typeof value === 'string' && URL_RE.test(value);
        case 'date':
            return value instanceof Date && !Number.isNaN(value.getTime());
        default:
            return true;
    }
}

/** Converts parseable numeric strings to numbers for min/max comparisons; returns other values as-is. */
function toComparableNumber(value: unknown, type?: RuleType): unknown {
    if (typeof value === 'number') return value;
    if (typeof value === 'string' && (type === 'number' || type === 'integer' || type === 'float')) {
        const n = Number(value);
        if (!Number.isNaN(n)) return n;
    }
    return value;
}

// ============================================
// Single rule execution
// ============================================

/** Checks whether a value is empty: `undefined`, `null`, empty string, or empty array (including whitespace-only strings when `whitespace` is true). */
function isEmpty(value: unknown, whitespace = false): boolean {
    if (value === undefined || value === null) return true;
    if (typeof value === 'string') {
        if (value === '') return true;
        if (whitespace && /^\s+$/.test(value)) return true;
        return false;
    }
    if (Array.isArray(value)) return value.length === 0;
    return false;
}

/** Runs a single validation rule. Resolves on pass; rejects with the error message on failure. */
export async function runRule(rule: RuleObject, value: unknown, t: Messages): Promise<void> {
    const empty = isEmpty(value, rule.whitespace);

    // required
    if (rule.required) {
        if (empty) throw new Error(rule.message ?? t.required);
    }

    // Skip remaining rules when the value is empty.
    if (empty) return;

    // type
    if (rule.type && !checkType(value, rule.type)) {
        throw new Error(rule.message ?? t.wrongType(rule.type));
    }

    // min / max / len: supports numeric values as well as array/string lengths.
    // For number/integer/float types, numeric strings compare numerically (so "5" is not treated as length 1).
    if (typeof rule.min === 'number') {
        const cmp = toComparableNumber(value, rule.type);
        const len = typeof cmp === 'number' ? cmp : (cmp as { length: number }).length;
        if (typeof len === 'number' && len < rule.min) {
            throw new Error(rule.message ?? t.tooSmall(rule.min));
        }
    }
    if (typeof rule.max === 'number') {
        const cmp = toComparableNumber(value, rule.type);
        const len = typeof cmp === 'number' ? cmp : (cmp as { length: number }).length;
        if (typeof len === 'number' && len > rule.max) {
            throw new Error(rule.message ?? t.tooLarge(rule.max));
        }
    }
    if (typeof rule.len === 'number') {
        const cmp = toComparableNumber(value, rule.type);
        const len = typeof cmp === 'number' ? cmp : (cmp as { length: number }).length;
        if (typeof len === 'number' && len !== rule.len) {
            throw new Error(rule.message ?? t.wrongLength(rule.len));
        }
    }

    // pattern
    if (rule.pattern instanceof RegExp) {
        // RegExps with `g` or `y` read and write `lastIndex`; do not share cursor state with the caller or subsequent checks.
        const pattern = rule.pattern.global || rule.pattern.sticky ? new RegExp(rule.pattern) : rule.pattern;
        if (typeof value !== 'string' || !pattern.test(value)) {
            throw new Error(rule.message ?? t.wrongFormat);
        }
    }

    // Custom validator.
    if (typeof rule.validator === 'function') {
        const result = await rule.validator(rule, value);
        if (typeof result === 'string' && result.length > 0) {
            throw new Error(result);
        }
    }
}
