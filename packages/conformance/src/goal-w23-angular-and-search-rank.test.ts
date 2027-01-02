import '@angular/compiler';
import { describe, expect, it } from 'vitest';
import { rankByQuery, scoreSearchMatch } from '@monok-ui/core';

describe('Wave 23: Angular MkSortableDataTableComponent & search-rank', () => {
  it('ranks exact > prefix > boundary > substring > subsequence and drops non-matches', () => {
    expect(scoreSearchMatch('button', 'button')).toBeGreaterThan(
      scoreSearchMatch('button-group', 'button')
    );
    expect(scoreSearchMatch('button-group', 'button')).toBeGreaterThan(
      scoreSearchMatch('sample-button', 'button')
    );
    expect(scoreSearchMatch('sample-button', 'button')).toBeGreaterThan(
      scoreSearchMatch('mybutton', 'button')
    );
    expect(scoreSearchMatch('combobox', 'cb')).toBeGreaterThan(0);
    expect(scoreSearchMatch('slider', 'zzz')).toBe(0);

    const ranked = rankByQuery(
      [
        { id: '1', name: 'mybutton' },
        { id: '2', name: 'sample-button' },
        { id: '3', name: 'button' },
        { id: '4', name: 'switch' },
      ],
      'button',
      (item) => item.name
    );
    expect(ranked.map((r) => r.name)).toEqual(['button', 'sample-button', 'mybutton']);
  });
});
