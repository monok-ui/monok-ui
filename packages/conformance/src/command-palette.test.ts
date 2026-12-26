import { describe, expect, it, vi } from 'vitest';
import { createCommandPaletteMachine } from '@monok-ui/core';
import { groupCommands } from '@monok-ui/dom';

const items = [
  { id: 'theme', label: 'Change theme', group: 'View' },
  { id: 'new', label: 'New file', group: 'Files' },
  { id: 'zoom', label: 'Zoom in', group: 'View' },
  { id: 'file-info', label: 'File details', group: 'Files' },
  { id: 'help', label: 'Help' },
];

describe('Command palette machine', () => {
  it('keeps groups together, so the arrow keys follow the order on screen', () => {
    const machine = createCommandPaletteMachine({ items, defaultOpen: true });
    const { filteredItems } = machine.getSnapshot();
    expect(filteredItems.map((item) => item.id)).toEqual(['theme', 'zoom', 'new', 'file-info', 'help']);
    expect(groupCommands(filteredItems)).toEqual([
      { name: 'View', indexes: [0, 1] },
      { name: 'Files', indexes: [2, 3] },
      { name: '', indexes: [4] },
    ]);
    machine.destroy();
  });

  it('puts the best match first', () => {
    const machine = createCommandPaletteMachine({ items, defaultOpen: true });
    machine.send({ type: 'SET_QUERY', query: 'file' });
    expect(machine.getSnapshot().filteredItems.map((item) => item.id)).toEqual(['file-info', 'new']);
    expect(machine.getSnapshot().activeId).toBe('file-info');
    machine.destroy();
  });

  it('starts empty and at the first command each time, also when `open` closes it', () => {
    const onQueryChange = vi.fn();
    const machine = createCommandPaletteMachine({ items, open: true, onQueryChange });
    machine.send({ type: 'SET_QUERY', query: 'zoom' });
    machine.replaceProps({ items, open: false, onQueryChange });
    machine.replaceProps({ items, open: true, onQueryChange });
    expect(machine.getSnapshot()).toMatchObject({ query: '', activeId: 'theme' });
    machine.destroy();
  });
});
