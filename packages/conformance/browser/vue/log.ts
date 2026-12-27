import { computed, ref } from 'vue';
import type { VueMenuEntry } from '@monok-ui/vue';

export const FRUIT = ['Apple', 'Apricot', 'Banana', 'Cherry', 'Durian'].map((label) => ({
  value: label.toLowerCase(),
  label,
  disabled: label === 'Cherry',
}));

export const STYLES = [
  { value: 'bold', label: 'Bold' },
  { value: 'italic', label: 'Italic' },
  { value: 'strike', label: 'Strike', disabled: true },
];

export const PLANS = [
  { value: 'free', label: 'Free' },
  { value: 'team', label: 'Team', description: 'Up to ten people' },
  { value: 'big', label: 'Company', disabled: true },
];

export const COMMANDS = [
  { id: 'new', label: 'New file', group: 'Files', shortcut: 'N' },
  { id: 'open', label: 'Open file', group: 'Files' },
  { id: 'lock', label: 'Lock file', group: 'Files', disabled: true },
  { id: 'dark', label: 'Dark theme', group: 'View', keywords: ['night'] },
  { id: 'zoom', label: 'Zoom to file', group: 'View' },
  ...Array.from({ length: 12 }, (_, index) => ({ id: `recent-${index}`, label: `Recent ${index + 1}`, group: 'Recent' })),
];

export const FILE_MENU: VueMenuEntry[] = [
  { id: 'rename', label: 'Rename' },
  { id: 'share', label: 'Share', disabled: true },
  { type: 'separator' },
  { id: 'remove', label: 'Remove', destructive: true },
];

export const SUBMENU_ITEMS: VueMenuEntry[] = [
  { id: 'rename', label: 'Rename' },
  {
    type: 'submenu',
    id: 'share',
    label: 'Share',
    items: [
      { id: 'copy-link', label: 'Copy link' },
      { id: 'email', label: 'Email' },
      {
        type: 'submenu',
        id: 'export',
        label: 'Export',
        items: [
          { id: 'pdf', label: 'PDF' },
          { id: 'csv', label: 'CSV' },
        ],
      },
    ],
  },
  { type: 'submenu', id: 'restricted', label: 'Restricted', disabled: true, items: [{ id: 'nope', label: 'Nope' }] },
  { type: 'separator' },
  { id: 'archive-all', label: 'Archive' },
];

export function useLog() {
  const entries = ref<string[]>([]);
  return { log: computed(() => entries.value.join('|')), add: (entry: string) => entries.value.push(entry) };
}

export function formText(event: Event): string {
  return new URLSearchParams(new FormData(event.currentTarget as HTMLFormElement) as never).toString();
}
