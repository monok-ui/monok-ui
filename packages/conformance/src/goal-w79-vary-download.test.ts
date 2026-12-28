import { describe, expect, it } from 'vitest';
import { createDownloadDescriptor, sanitizeDownloadFilename } from '@monok-ui/core';

describe('Wave 79: DownloadTrigger', () => {
  it('sanitizes download filenames against traversal and reserved Windows names', () => {
    expect(sanitizeDownloadFilename('../../evil:file?.csv')).toBe('evil-file-.csv');
    expect(sanitizeDownloadFilename('CON.txt')).toBe('download.txt');
    expect(createDownloadDescriptor('report.json', 'application/json; charset=utf-8')).toEqual({
      fileName: 'report.json',
      mimeType: 'application/json',
      valid: true,
    });
  });
});
