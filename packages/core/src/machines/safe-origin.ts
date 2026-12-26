/**
 * Zero-DOM ES2022 W3C/WHATWG `Origin` triple parser & exact allowlist matcher.
 * Normalizes scheme/host casing and default ports (`http:80`, `https:443`), rejects credentials,
 * paths, queries, fragments, and opaque `null` origins, and blocks prefix-spoofing domains.
 */

export interface SafeOrigin {
  readonly scheme: 'http' | 'https';
  readonly host: string;
  readonly port: number | null;
  readonly canonical: string;
}

const ORIGIN_RE = /^(https?):\/\/(\[[0-9a-fA-F:]+\]|[a-zA-Z0-9.-]+)(?::(\d{1,5}))?$/i;

function isValidIpv6(literal: string): boolean {
  if (!literal || /[^0-9a-f:]/i.test(literal)) return false;
  if (literal.includes(':::')) return false;
  const doubleColons = literal.split('::');
  if (doubleColons.length > 2) return false;
  const hexGroup = /^[0-9a-f]{1,4}$/i;
  if (doubleColons.length === 2) {
    const left = doubleColons[0] ? doubleColons[0].split(':') : [];
    const right = doubleColons[1] ? doubleColons[1].split(':') : [];
    if (left.some((g) => !hexGroup.test(g)) || right.some((g) => !hexGroup.test(g))) return false;
    return left.length + right.length < 8;
  }
  const groups = literal.split(':');
  return groups.length === 8 && groups.every((g) => hexGroup.test(g));
}

function isValidHost(host: string): boolean {
  if (!host) return false;
  if (host.startsWith('[') && host.endsWith(']')) {
    return isValidIpv6(host.slice(1, -1));
  }
  if (host.startsWith('.') || host.endsWith('.') || host.includes('..') || host.length > 253) return false;
  const labels = host.split('.');
  if (labels.some((l) => l.length === 0 || l.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(l))) {
    return false;
  }
  // If all labels are numeric, enforce valid IPv4 octets (0..255, no leading zeros).
  if (labels.every((l) => /^\d+$/.test(l))) {
    if (labels.length !== 4) return false;
    return labels.every((l) => (l === '0' || !l.startsWith('0')) && Number(l) <= 255);
  }
  return true;
}

export function parseSafeOrigin(raw: string | null | undefined): SafeOrigin | null {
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
    if (match[3].startsWith('0')) return null;
    const parsedPort = Number(match[3]);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) return null;
    const isDefault = (scheme === 'http' && parsedPort === 80) || (scheme === 'https' && parsedPort === 443);
    port = isDefault ? null : parsedPort;
  }

  const canonical = port === null ? `${scheme}://${host}` : `${scheme}://${host}:${port}`;
  return { scheme, host, port, canonical };
}

export function isAllowedOrigin(
  candidate: string | null | undefined,
  allowlist: readonly string[],
): boolean {
  const parsed = parseSafeOrigin(candidate);
  if (!parsed) return false;
  for (const entry of allowlist) {
    const allowed = parseSafeOrigin(entry);
    if (allowed && allowed.canonical === parsed.canonical) {
      return true;
    }
  }
  return false;
}
