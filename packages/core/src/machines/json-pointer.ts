/**
 * Zero-DOM ES2022 RFC 6901 JSON Pointer parser/getter with prototype-pollution rejection.
 * Replaces `~1` -> `/` BEFORE `~0` -> `~` so `~01` decodes accurately to `~1`.
 */

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function escapeJsonPointerToken(token: string): string {
  return token.replace(/~/g, '~0').replace(/\//g, '~1');
}

const INVALID_ESCAPE_RE = /~(?![01])/;

export function unescapeJsonPointerToken(token: string): string {
  if (INVALID_ESCAPE_RE.test(token)) {
    throw new Error(`Invalid RFC 6901 escape sequence in JSON Pointer token: "${token}"`);
  }
  return token.replace(/~1/g, '/').replace(/~0/g, '~');
}

export function parseJsonPointer(pointer: string): string[] | null {
  if (pointer === '') return [];
  if (!pointer.startsWith('/')) return null;
  const rawTokens = pointer.slice(1).split('/');
  if (rawTokens.some((t) => INVALID_ESCAPE_RE.test(t))) return null;
  const tokens = rawTokens.map(unescapeJsonPointerToken);
  if (tokens.some((t) => FORBIDDEN_KEYS.has(t))) return null;
  return tokens;
}

export function compileJsonPointer(tokens: ReadonlyArray<string>): string {
  if (tokens.length === 0) return '';
  return `/${tokens.map(escapeJsonPointerToken).join('/')}`;
}

export function getByJsonPointer(root: unknown, pointer: string): unknown {
  const tokens = parseJsonPointer(pointer);
  if (!tokens) return undefined;
  let current: unknown = root;
  for (const token of tokens) {
    if (current === null || typeof current !== 'object') return undefined;
    if (!Object.prototype.hasOwnProperty.call(current, token)) return undefined;
    current = (current as Record<string, unknown>)[token];
  }
  return current;
}
