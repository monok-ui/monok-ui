import { computed, ref } from 'vue';
import { createMenuMachine, menuLevelActions, resolveMenuLevel } from '@monok-ui/core/menu';
import { useMachine } from './shared';

export interface MkMenuEntry {
  /** Leave out for an action, or use `'submenu'`, `'separator'`, or `'label'`. */
  type?: 'item' | 'submenu' | 'separator' | 'label';
  /** Required for actions and submenus. */
  id?: string;
  /** Visible text. An open submenu shows it as its heading. */
  label?: string;
  /** Shows the entry, but it cannot be chosen. */
  disabled?: boolean;
  /** Marks an action that deletes or cannot be undone. */
  destructive?: boolean;
  /** Nested entries shown in place when a submenu opens. */
  items?: MkMenuEntry[];
}

/** State of a menu whose submenus open in place. */
export function useMenu(options: {
  getItems: () => readonly MkMenuEntry[];
  onSelect: (id: string) => void;
  onOpenChange?: (open: boolean) => void;
}) {
  const path = ref<string[]>([]);
  const level = computed(() => resolveMenuLevel(options.getItems(), path.value));
  const { snapshot, send } = useMachine(createMenuMachine, () => ({
    items: menuLevelActions(level.value.items),
    onOpenChange: (open: boolean) => {
      path.value = [];
      options.onOpenChange?.(open);
    },
    onSelect: (item: { id: string }) => options.onSelect(item.id),
  }));
  return {
    snapshot,
    level,
    open: () => send({ type: 'OPEN', focusFirst: false }),
    close: () => send({ type: 'CLOSE' }),
    choose(entry: MkMenuEntry) {
      if (entry.disabled || !entry.id) return;
      if (entry.type === 'submenu') path.value = [...path.value, entry.id];
      else send({ type: 'SELECT', id: entry.id });
    },
    back() {
      path.value = path.value.slice(0, -1);
    },
  };
}
