import { describe, expect, it } from 'vitest';
import {
  MkActionSheet,
  MkCascader,
  MkDataTable,
  MkFloatingDock,
  MkHoverCard,
  MkMentionInput,
  MkSearchBar,
  MkTicketCard,
  MkToggleGroup,
  MkTour,
  MkTreeView,
  MkVirtualList,
} from '@monok-ui/vue';

describe('MUI-P-043: Vue 3 Wave 9 full parity exports', () => {
  it('exports all 12 Vue 3 parity components cleanly', () => {
    expect(MkTreeView.name).toBe('MkTreeView');
    expect(MkCascader.name).toBe('MkCascader');
    expect(MkTour.name).toBe('MkTour');
    expect(MkHoverCard.name).toBe('MkHoverCard');
    expect(MkSearchBar.name).toBe('MkSearchBar');
    expect(MkToggleGroup.name).toBe('MkToggleGroup');
    expect(MkDataTable.name).toBe('MkDataTable');
    expect(MkFloatingDock.name).toBe('MkFloatingDock');
    expect(MkTicketCard.name).toBe('MkTicketCard');
    expect(MkActionSheet.name).toBe('MkActionSheet');
    expect(MkVirtualList.name).toBe('MkVirtualList');
    expect(MkMentionInput.name).toBe('MkMentionInput');
  });
});
