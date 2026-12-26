import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { extractInitials, pickAvatarToneIndex, validateEnvKey } from '@monok-ui/core';
import { EnvKeyStatusBadge, InitialsChip } from '@monok-ui/react';

describe('Wave 64: InitialsChip, EnvKeyStatusBadge, react/web 200+ & 500+ targets (MUI-P-324 / MUI-P-325)', () => {
  it('extracts Unicode-safe initials and computes deterministic FNV-1a tone slots', () => {
    expect(extractInitials('Ada Lovelace')).toBe('AL');
    expect(extractInitials('Grace Murray Hopper')).toBe('GH');
    expect(extractInitials('Monok')).toBe('MO');
    expect(extractInitials('   ')).toBe('?');
    expect(extractInitials('🚀 Launch')).toBe('🚀L');
    const a = pickAvatarToneIndex('alice@monok.ui', 6);
    expect(a).toBe(pickAvatarToneIndex('  ALICE@MONOK.UI ', 6));
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(6);
  });

  it('validates POSIX env keys and flags risky runtime variables', () => {
    expect(validateEnvKey('API_BASE_URL')).toEqual({
      isValid: true,
      normalizedKey: 'API_BASE_URL',
      isRisky: false,
      reason: null,
    });
    expect(validateEnvKey('LD_PRELOAD')).toMatchObject({ isValid: true, isRisky: true });
    expect(validateEnvKey('bad-key')).toMatchObject({ isValid: false, reason: 'invalid_syntax' });
    expect(validateEnvKey('   ')).toMatchObject({ isValid: false, reason: 'empty' });
    expect(validateEnvKey('A'.repeat(129))).toMatchObject({ isValid: false, reason: 'too_long' });
  });

  it('renders InitialsChip and EnvKeyStatusBadge cleanly during SSR', () => {
    expect(renderToStaticMarkup(React.createElement(InitialsChip, { name: 'Ada Lovelace' }))).toContain('AL');
    const risky = renderToStaticMarkup(React.createElement(EnvKeyStatusBadge, { envKey: 'NODE_OPTIONS' }));
    expect(risky).toContain('data-state="risky"');
    expect(risky).toContain('NODE_OPTIONS (risky)');
  });
});
