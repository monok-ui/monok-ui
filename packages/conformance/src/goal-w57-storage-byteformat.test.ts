import { describe, expect, it, vi } from 'vitest';
import {
  computeQuotaPercent,
  createDebounceQueryMachine,
  formatBytes,
} from '@monok-ui/core';

describe('Wave 57: ByteFormat, DebounceQuery & StorageQuotaSummary (MUI-P-289 / MUI-P-290)', () => {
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

  it('supports deterministic flush, commit-now, cancel, and clear in DebounceQuery', () => {
    const commits: string[] = [];
    const onCommit = vi.fn((q: string) => commits.push(q));
    const q = createDebounceQueryMachine({ initialQuery: '', onCommit });

    q.send({ type: 'INPUT', value: 'monok' });
    expect(q.getSnapshot().pending).toBe(true);
    expect(q.getSnapshot().committedQuery).toBe('');

    q.send({ type: 'CANCEL' });
    expect(q.getSnapshot().rawQuery).toBe('');
    expect(q.getSnapshot().pending).toBe(false);

    q.send({ type: 'INPUT', value: 'button' });
    q.send({ type: 'FLUSH' });
    expect(q.getSnapshot().committedQuery).toBe('button');

    q.send({ type: 'COMMIT_NOW', value: 'sheet' });
    q.send({ type: 'CLEAR' });
    expect(commits).toEqual(['button', 'sheet', '']);
    q.destroy();
  });
});
