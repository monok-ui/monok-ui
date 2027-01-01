import { describe, expect, it } from 'vitest';
import { getAvatarInitials, getAvatarToneColor } from '@monok-ui/core';

describe('Wave 29: Unicode Avatar utilities', () => {
  it('extracts Unicode-safe Avatar initials and deterministic tone colors', () => {
    expect(getAvatarInitials('Alice Smith')).toBe('AS');
    expect(getAvatarInitials('张伟')).toBe('张');
    expect(getAvatarInitials('Monok')).toBe('MO');
    expect(getAvatarInitials('Monok', { maxChars: 1 })).toBe('M');
    expect(getAvatarInitials('   ')).toBe('?');
    expect(getAvatarToneColor('alice@monok.ui')).toBe(getAvatarToneColor('alice@monok.ui'));
    expect(getAvatarToneColor('alice@monok.ui')).toMatch(/^#[0-9a-f]{6}$/i);
  });
});
