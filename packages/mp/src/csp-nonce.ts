/**
 * Pure zero-DOM ES2022 W3C CSP Level 3 nonce validator for uni-app
 * and WeChat Mini-Program runtimes, matching `packages/core/src/machines/csp-nonce.ts`.
 * Verifies Base64/Base64URL charset and minimum 128 bits (16 raw bytes) pre-encoding length.
 */

export interface MpCspNonceCheck {
  readonly isValid: boolean;
  readonly rawByteLength: number;
  readonly reason: 'empty' | 'invalid_charset' | 'insufficient_entropy' | null;
}

const B64_RE = /^[A-Za-z0-9+/_-]+={0,2}$/;

export function validateMpCspNonce(raw: string | null | undefined, minRawBytes = 16): MpCspNonceCheck {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return { isValid: false, rawByteLength: 0, reason: 'empty' };
  }
  const trimmed = raw.trim();
  if (!B64_RE.test(trimmed)) {
    return { isValid: false, rawByteLength: 0, reason: 'invalid_charset' };
  }
  const unpaddedLen = trimmed.replace(/=+$/, '').length;
  if (unpaddedLen % 4 === 1) {
    return { isValid: false, rawByteLength: 0, reason: 'invalid_charset' };
  }
  const rawByteLength = Math.floor((unpaddedLen * 3) / 4);
  const minBytes = Number.isFinite(minRawBytes) && minRawBytes >= 1 ? Math.floor(minRawBytes) : 16;
  if (rawByteLength < minBytes) {
    return { isValid: false, rawByteLength, reason: 'insufficient_entropy' };
  }
  return { isValid: true, rawByteLength, reason: null };
}
