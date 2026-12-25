import { createStoreMachine, type Machine } from '../kernel.js';
import type { TextDirection } from './i18n.js';

export interface MenubarSubmenuItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface MenubarTriggerSpec {
  id: string;
  label: string;
  disabled?: boolean;
  items: readonly MenubarSubmenuItem[];
}

export interface MenubarProps {
  menus: readonly MenubarTriggerSpec[];
  direction?: TextDirection;
  loopFocus?: boolean;
  onSelect?: (menuId: string, itemId: string) => void;
}

export interface MenubarSnapshot {
  focusedMenuId: string | null;
  openMenuId: string | null;
  focusedItemId: string | null;
}

export type MenubarEvent =
  | { type: 'FOCUS_MENU'; menuId: string }
  | { type: 'OPEN_MENU'; menuId: string; focusFirst?: boolean }
  | { type: 'CLOSE_ALL' }
  | { type: 'SELECT_ITEM'; menuId: string; itemId: string }
  | { type: 'KEY'; key: string };

export type MenubarMachine = Machine<MenubarSnapshot, MenubarEvent, MenubarProps>;

/**
 * Pure zero-DOM WAI-ARIA APG / Base UI persistent horizontal `Menubar` FSM.
 * Supports RTL arrow mirroring, `loopFocus`, `ArrowDown` submenu entry, `Escape` close,
 * and single-character type-ahead navigation inside open submenus.
 */
export function createMenubarMachine(initialProps: MenubarProps): MenubarMachine {
  const firstMenu = initialProps.menus.find((m) => !m.disabled)?.id ?? null;

  return createStoreMachine<MenubarSnapshot, MenubarEvent, MenubarProps, MenubarSnapshot>({
    initialProps,
    initialState: {
      focusedMenuId: firstMenu,
      openMenuId: null,
      focusedItemId: null,
    },
    projectSnapshot: (state) => state,
    reduce(state, event, props, effects) {
      const enabledMenus = props.menus.filter((m) => !m.disabled);
      if (enabledMenus.length === 0) return state;
      const loop = props.loopFocus ?? true;
      const dir: TextDirection = props.direction ?? 'ltr';

      const firstEnabledItem = (menuId: string): string | null => {
        const menu = enabledMenus.find((m) => m.id === menuId);
        return menu?.items.find((i) => !i.disabled)?.id ?? null;
      };

      const stepMenu = (currentId: string | null, delta: 1 | -1): MenubarTriggerSpec => {
        const idx = Math.max(0, enabledMenus.findIndex((m) => m.id === currentId));
        const nextIdx = loop
          ? (idx + delta + enabledMenus.length) % enabledMenus.length
          : Math.max(0, Math.min(enabledMenus.length - 1, idx + delta));
        return enabledMenus[nextIdx]!;
      };

      if (event.type === 'FOCUS_MENU') {
        const hit = enabledMenus.find((m) => m.id === event.menuId);
        if (!hit) return state;
        return {
          focusedMenuId: hit.id,
          openMenuId: state.openMenuId !== null ? hit.id : null,
          focusedItemId: state.openMenuId !== null ? firstEnabledItem(hit.id) : null,
        };
      }

      if (event.type === 'OPEN_MENU') {
        const hit = enabledMenus.find((m) => m.id === event.menuId);
        if (!hit) return state;
        return {
          focusedMenuId: hit.id,
          openMenuId: hit.id,
          focusedItemId: event.focusFirst === false ? null : firstEnabledItem(hit.id),
        };
      }

      if (event.type === 'CLOSE_ALL') {
        if (state.openMenuId === null && state.focusedItemId === null) return state;
        return {
          focusedMenuId: state.openMenuId ?? state.focusedMenuId,
          openMenuId: null,
          focusedItemId: null,
        };
      }

      if (event.type === 'SELECT_ITEM') {
        const menu = enabledMenus.find((m) => m.id === event.menuId);
        const item = menu?.items.find((i) => i.id === event.itemId);
        if (!menu || !item || item.disabled) return state;
        effects.defer(() => props.onSelect?.(menu.id, item.id));
        return {
          focusedMenuId: menu.id,
          openMenuId: null,
          focusedItemId: null,
        };
      }

      if (event.type === 'KEY') {
        const activeId = state.openMenuId ?? state.focusedMenuId ?? enabledMenus[0]!.id;

        if (event.key === 'Escape') {
          if (state.openMenuId === null) return state;
          return {
            focusedMenuId: state.openMenuId,
            openMenuId: null,
            focusedItemId: null,
          };
        }

        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          const delta: 1 | -1 =
            event.key === 'ArrowRight' ? (dir === 'rtl' ? -1 : 1) : dir === 'rtl' ? 1 : -1;
          const next = stepMenu(activeId, delta);
          return {
            focusedMenuId: next.id,
            openMenuId: state.openMenuId !== null ? next.id : null,
            focusedItemId: state.openMenuId !== null ? firstEnabledItem(next.id) : null,
          };
        }

        if (state.openMenuId === null) {
          if (event.key === 'Home') {
            return { ...state, focusedMenuId: enabledMenus[0]!.id };
          }
          if (event.key === 'End') {
            return { ...state, focusedMenuId: enabledMenus[enabledMenus.length - 1]!.id };
          }
          if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            return {
              focusedMenuId: activeId,
              openMenuId: activeId,
              focusedItemId: firstEnabledItem(activeId),
            };
          }
          return state;
        }

        const openMenu = enabledMenus.find((m) => m.id === state.openMenuId);
        const items = openMenu?.items.filter((i) => !i.disabled) ?? [];
        if (items.length === 0) return state;
        const itemIdx = Math.max(0, items.findIndex((i) => i.id === state.focusedItemId));

        if (event.key === 'ArrowDown') {
          const next = loop ? (itemIdx + 1) % items.length : Math.min(items.length - 1, itemIdx + 1);
          return { ...state, focusedItemId: items[next]!.id };
        }
        if (event.key === 'ArrowUp') {
          const next = loop
            ? (itemIdx - 1 + items.length) % items.length
            : Math.max(0, itemIdx - 1);
          return { ...state, focusedItemId: items[next]!.id };
        }
        if (event.key === 'Home') {
          return { ...state, focusedItemId: items[0]!.id };
        }
        if (event.key === 'End') {
          return { ...state, focusedItemId: items[items.length - 1]!.id };
        }
        if (event.key === 'Enter' || event.key === ' ') {
          const target = items[itemIdx]!;
          effects.defer(() => props.onSelect?.(state.openMenuId!, target.id));
          return { focusedMenuId: state.openMenuId, openMenuId: null, focusedItemId: null };
        }
        if (event.key.length === 1 && /\S/.test(event.key)) {
          const ch = event.key.toLowerCase();
          for (let offset = 1; offset <= items.length; offset += 1) {
            const candidate = items[(itemIdx + offset) % items.length]!;
            if (candidate.label.trim().toLowerCase().startsWith(ch)) {
              return { ...state, focusedItemId: candidate.id };
            }
          }
        }
      }

      return state;
    },
  });
}
