import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { decodeBase64UrlUtf8, encodeBase64UrlUtf8, validateCspNonce } from '@monok-ui/core';
import { CspNonceBadge, EncodedTokenPill } from '@monok-ui/react';

describe('Wave 68: Pure Base64URL, CSP Level 3 Nonce & 100 Angular Standalone (MUI-P-346 / MUI-P-347)', () => {
  it('round-trips UTF-8 and surrogate-pair emoji via pure ES2022 RFC 4648 Base64URL', () => {
    const encoded = encodeBase64UrlUtf8('Hello, 世界! 👋');
    expect(encoded).toBe('SGVsbG8sIOS4lueVjCEg8J-Riw');
    expect(encoded).not.toMatch(/[=+/]/);
    expect(decodeBase64UrlUtf8(encoded)).toBe('Hello, 世界! 👋');
    expect(decodeBase64UrlUtf8('')).toBe('');
    expect(decodeBase64UrlUtf8('a')).toBeNull();
    expect(decodeBase64UrlUtf8('bad$char')).toBeNull();
  });

  it('enforces W3C CSP Level 3 128-bit (16-byte) minimum nonce length and charset', () => {
    expect(validateCspNonce('MDEyMzQ1Njc4OWFiY2RlZg==')).toEqual({
      isValid: true,
      rawByteLength: 16,
      reason: null,
    });
    expect(validateCspNonce('c2hvcnQ=')).toMatchObject({ isValid: false, reason: 'insufficient_entropy' });
    expect(validateCspNonce('bad!nonce')).toMatchObject({ isValid: false, reason: 'invalid_charset' });
    expect(validateCspNonce('   ')).toMatchObject({ isValid: false, reason: 'empty' });
  });

  it('renders EncodedTokenPill and CspNonceBadge cleanly during SSR', () => {
    expect(renderToStaticMarkup(React.createElement(EncodedTokenPill, { value: 'monok' }))).toContain('bW9ub2s');
    const badge = renderToStaticMarkup(
      React.createElement(CspNonceBadge, { nonce: 'MDEyMzQ1Njc4OWFiY2RlZg==' })
    );
    expect(badge).toContain('data-valid="true"');
    expect(badge).toContain('128-bit');
  });
});
