/**
 * Pure zero-DOM ES2022 W3C/WHATWG `Origin` triple parser & exact allowlist matcher
 * matching `packages/core/src/machines/safe-origin.ts` for uni-app & WeChat Mini-Programs.
 * Zero DOM globals and zero `@monok-ui/core` runtime imports.
 */

export interface MpSafeOrigin {
  readonly scheme: 'http' | 'https';
  readonly host: string;
  readonly port: number | null;
  readonly canonical: string;
}

const ORIGIN_RE = /^(https?):\/\/(\[[0-9a-fA-F:]+\]|[a-zA-Z0-9.-]+)(?::(\d{1,5}))?$/i;

function isValidHost(host: string): boolean {
  if (!host) return false;
  if (host.startsWith('[') && host.endsWith(']')) {
    return host.length > 2 && !host.slice(1, -1).includes(']');
  }
  if (host.startsWith('.') || host.endsWith('.') || host.includes('..')) return false;
  return /^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/.test(host);
}

export function parseMpSafeOrigin(raw: string | null | undefined): MpSafeOrigin | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return null;
  const match = ORIGIN_RE.exec(trimmed);
  if (!match) return null;

  const scheme = match[1]!.toLowerCase() as 'http' | 'https';
  const host = match[2]!.toLowerCase();
  if (!isValidHost(host)) return null;

  let port: number | null = null;
  if (match[3] !== undefined) {
    const parsedPort = Number(match[3]);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) return null;
    const isDefault =
      (scheme === 'http' && parsedPort === 80) || (scheme === 'https' && parsedPort === 443);
    port = isDefault ? null : parsedPort;
  }

  const canonical = port === null ? `${scheme}://${host}` : `${scheme}://${host}:${port}`;
  return { scheme, host, port, canonical };
}

export function isMpAllowedOrigin(
  candidate: string | null | undefined,
  allowlist: readonly string[]
): boolean {
  const parsed = parseMpSafeOrigin(candidate);
  if (!parsed) return false;
  for (const entry of allowlist) {
    const allowed = parseMpSafeOrigin(entry);
    if (allowed && allowed.canonical === parsed.canonical) {
      return true;
    }
  }
  return false;
}
