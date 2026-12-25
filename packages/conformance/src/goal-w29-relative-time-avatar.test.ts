import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatRelativeTime, getAvatarInitials, getAvatarToneColor } from '@monok-ui/core';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Wave 29: Hermes-safe relative-time & Unicode Avatar utilities', () => {
  it('formats relative time via native Intl and pure-JS fallback across en-US/zh-CN/ar', () => {
    const now = 1_700_000_000_000;
    expect(formatRelativeTime(now - 2_000, { nowMs: now, locale: 'en-US' })).toBe('just now');
    expect(formatRelativeTime(now - 2_000, { nowMs: now, locale: 'zh-CN' })).toBe('刚刚');
    expect(formatRelativeTime(now - 2_000, { nowMs: now, locale: 'ar' })).toBe('الآن');

    // Stub Intl to undefined (Hermes / older WeChat Mini-Program fallback)
    vi.stubGlobal('Intl', undefined);
    expect(formatRelativeTime(now - 5 * 60_000, { nowMs: now, locale: 'en-US' })).toBe('5 minutes ago');
    expect(formatRelativeTime(now + 2 * 3_600_000, { nowMs: now, locale: 'en-US' })).toBe('in 2 hours');
    expect(formatRelativeTime(now - 3 * 86_400_000, { nowMs: now, locale: 'zh-CN' })).toBe('3天前');
    expect(formatRelativeTime(now - 5 * 60_000, { nowMs: now, locale: 'ar' })).toBe('منذ 5 دقيقة');
    expect(formatRelativeTime(Number.NaN, { nowMs: now, locale: 'en-US' })).toBe('just now');
  });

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
