import { describe, expect, it } from 'vitest';
import { resolveSkeletonA11y } from '@monok-ui/core';

describe('Wave 77: SkeletonA11y', () => {
  it('hides decorative skeletons and marks semantic loading regions busy', () => {
    expect(resolveSkeletonA11y()).toEqual({
      role: undefined,
      ariaBusy: undefined,
      ariaHidden: 'true',
      ariaLabel: undefined,
      decorative: true,
    });
    expect(resolveSkeletonA11y({ decorative: false, label: 'Loading rows' })).toEqual({
      role: 'status',
      ariaBusy: 'true',
      ariaHidden: undefined,
      ariaLabel: 'Loading rows',
      decorative: false,
    });
  });
});
