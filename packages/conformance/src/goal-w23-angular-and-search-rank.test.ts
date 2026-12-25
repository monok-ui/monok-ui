import '@angular/compiler';
import { describe, expect, it } from 'vitest';
import { rankByQuery, scoreSearchMatch } from '@monok-ui/core';
import { MkSortableDataTableComponent } from '@monok-ui/angular';

describe('Wave 23: Angular MkSortableDataTableComponent & search-rank', () => {
  it('ranks exact > prefix > boundary > substring > subsequence and drops non-matches', () => {
    expect(scoreSearchMatch('button', 'button')).toBeGreaterThan(
      scoreSearchMatch('button-group', 'button')
    );
    expect(scoreSearchMatch('button-group', 'button')).toBeGreaterThan(
      scoreSearchMatch('solid-button', 'button')
    );
    expect(scoreSearchMatch('solid-button', 'button')).toBeGreaterThan(
      scoreSearchMatch('mybutton', 'button')
    );
    expect(scoreSearchMatch('combobox', 'cb')).toBeGreaterThan(0);
    expect(scoreSearchMatch('slider', 'zzz')).toBe(0);

    const ranked = rankByQuery(
      [
        { id: '1', name: 'mybutton' },
        { id: '2', name: 'solid-button' },
        { id: '3', name: 'button' },
        { id: '4', name: 'switch' },
      ],
      'button',
      (item) => item.name
    );
    expect(ranked.map((r) => r.name)).toEqual(['button', 'solid-button', 'mybutton']);
  });

  it('Angular MkSortableDataTableComponent cycles ascending/descending/none and sorts nulls last', () => {
    const comp = new MkSortableDataTableComponent();
    comp.rows = [
      { id: '1', score: 30 },
      { id: '2', score: null },
      { id: '3', score: 10 },
    ];
    comp.columns = [{ id: 'score', header: 'Score', accessor: (r) => r['score'] as number | null }];

    expect(comp.getAriaSort('score')).toBe('none');
    comp.toggleSort('score');
    expect(comp.getAriaSort('score')).toBe('ascending');
    expect(comp.view.rows.map((r) => r.id)).toEqual(['3', '1', '2']);

    comp.toggleSort('score');
    expect(comp.getAriaSort('score')).toBe('descending');
    expect(comp.view.rows.map((r) => r.id)).toEqual(['1', '3', '2']);

    comp.toggleSort('score');
    expect(comp.getAriaSort('score')).toBe('none');
  });
});
