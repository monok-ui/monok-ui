import { describe, expect, it } from 'vitest';
import {
  createCommandPaletteMachine,
  createNumberInputMachine,
  createPaginationMachine,
  createRatingMachine,
  createSliderMachine,
} from '@monok-ui/core';

describe('Wave 27: finite-number guards & pagination token memoization', () => {
  it('slider rejects NaN/Infinity values and non-finite step cleanly', () => {
    const slider = createSliderMachine({ min: 0, max: 100, step: Number.POSITIVE_INFINITY, defaultValue: Number.NaN });
    expect(slider.getSnapshot().value).toBe(0);
    expect(Number.isFinite(slider.getSnapshot().ratio)).toBe(true);
    slider.send({ type: 'SET', value: Number.NaN });
    expect(slider.getSnapshot().value).toBe(0);
    slider.send({ type: 'STEP', direction: 'inc' });
    expect(slider.getSnapshot().value).toBe(1);
    slider.destroy();
  });

  it('stepper falls back to 0 instead of -Infinity when unbounded and given NaN', () => {
    const num = createNumberInputMachine({ defaultValue: Number.NaN });
    expect(num.getSnapshot().value).toBe(0);
    expect(Number.isFinite(num.getSnapshot().value)).toBe(true);
    num.send({ type: 'SET', value: Number.NaN });
    expect(num.getSnapshot().value).toBe(0);
    num.destroy();
  });

  it('rating rejects NaN values and non-finite max', () => {
    const rating = createRatingMachine({ max: Number.NaN, defaultValue: Number.NaN });
    expect(rating.getSnapshot().max).toBe(5);
    expect(rating.getSnapshot().value).toBe(0);
    rating.send({ type: 'SET', value: Number.NaN });
    expect(rating.getSnapshot().value).toBe(0);
    rating.destroy();
  });

  it('pagination guards NaN/Infinity and preserves referential equality of tokens', () => {
    const pager = createPaginationMachine({ totalItems: 100, pageSize: 10, defaultPage: Number.NaN });
    const snap1 = pager.getSnapshot();
    const snap2 = pager.getSnapshot();
    expect(snap1.page).toBe(1);
    expect(snap1.tokens).toBe(snap2.tokens);

    pager.send({ type: 'SET_PAGE', page: Number.NaN });
    expect(pager.getSnapshot().page).toBe(1);
    pager.send({ type: 'SET_PAGE', page: 5 });
    const snap5 = pager.getSnapshot();
    expect(snap5.page).toBe(5);
    expect(snap5.tokens).not.toBe(snap1.tokens);
    expect(snap5.tokens).toBe(pager.getSnapshot().tokens);
    pager.destroy();
  });

  it('command palette preserves referential equality of filteredItems for non-empty queries', () => {
    const cmd = createCommandPaletteMachine({
      items: [
        { id: '1', label: 'Open settings', keywords: ['prefs'] },
        { id: '2', label: 'Switch theme', keywords: ['dark'] },
      ],
      query: 'set',
    });
    const first = cmd.getSnapshot().filteredItems;
    const second = cmd.getSnapshot().filteredItems;
    expect(first).toHaveLength(1);
    expect(first).toBe(second);
    cmd.destroy();
  });
});
