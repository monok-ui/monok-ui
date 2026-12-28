import { describe, expect, it } from 'vitest';
import { extractInitials, pickAvatarToneIndex } from '@monok-ui/core';

describe('Wave 64: InitialsChip', () => {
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
});
