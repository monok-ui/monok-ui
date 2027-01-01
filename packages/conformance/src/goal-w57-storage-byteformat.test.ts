import { describe, expect, it } from 'vitest';
import { computeQuotaPercent, formatBytes } from '@monok-ui/core';

describe('Wave 57: ByteFormat', () => {
  it('formats SI and IEC byte sizes safely with finite and non-negative guards', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(Number.NaN)).toBe('0 B');
    expect(formatBytes(-512)).toBe('0 B');
    expect(formatBytes(1024, { standard: 'iec' })).toBe('1.0 KiB');
    expect(formatBytes(1000, { standard: 'si' })).toBe('1.0 KB');
    expect(formatBytes(5 * 1024 * 1024, { standard: 'iec', decimals: 2 })).toBe('5.00 MiB');
    expect(computeQuotaPercent(75, 100)).toBe(75);
    expect(computeQuotaPercent(200, 100)).toBe(100);
    expect(computeQuotaPercent(10, 0)).toBe(0);
  });
});
