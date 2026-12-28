import { describe, expect, it } from 'vitest';
import { computePageSlice } from '@monok-ui/core';

describe('Wave 61: ChunkPager', () => {
  it('computes deterministic clamped page slices including empty and overflow pages', () => {
    expect(computePageSlice({ total: 0, page: 3, pageSize: 10 })).toEqual({
      page: 1,
      pageSize: 10,
      totalPages: 1,
      startIndex: 0,
      endIndexExclusive: 0,
      rangeStart: 0,
      rangeEnd: 0,
    });
    expect(computePageSlice({ total: 25, page: 99, pageSize: 10 })).toEqual({
      page: 3,
      pageSize: 10,
      totalPages: 3,
      startIndex: 20,
      endIndexExclusive: 25,
      rangeStart: 21,
      rangeEnd: 25,
    });
    expect(computePageSlice({ total: 40, page: -2, pageSize: 0 })).toEqual({
      page: 1,
      pageSize: 10,
      totalPages: 4,
      startIndex: 0,
      endIndexExclusive: 10,
      rangeStart: 1,
      rangeEnd: 10,
    });
  });
});
