import { Comment, Fragment, h, Text, type Slot, type VNode, type VNodeChild } from 'vue';
import { toVueProps, type DomPartProps, type FieldParts } from '@monok-ui/dom';

export type SlotContent = VNodeChild | undefined;

export function isShown(content: SlotContent): boolean {
  if (content === undefined || content === null || content === '' || content === false) return false;
  if (Array.isArray(content)) return content.some((node) => isShown(node as SlotContent));
  // What a `v-if` leaves behind when it is false.
  if (typeof content === 'object' && 'type' in content) {
    if (content.type === Comment) return false;
    if (content.type === Fragment) return isShown(content.children as SlotContent);
  }
  return true;
}

/** Slot content when the slot has any, otherwise the prop of the same name. */
export function slotOr(slot: Slot | undefined, fallback?: SlotContent): SlotContent {
  const content = slot?.();
  return content && isShown(content) ? content : fallback;
}

const icon = (paths: string[]) =>
  h(
    'svg',
    {
      width: 16,
      height: 16,
      viewBox: '0 0 16 16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.75,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    paths.map((d) => h('path', { d }))
  );

export const chevronIcon = () => icon(['m4.5 6.5 3.5 3.5 3.5-3.5']);
export const checkIcon = () => icon(['m3.5 8.5 3 3 6-7']);
export const minusIcon = () => icon(['M4 8h8']);
export const plusIcon = () => icon(['M4 8h8M8 4v8']);
export const closeIcon = () => icon(['m4.5 4.5 7 7m0-7-7 7']);
export const infoIcon = () => icon(['M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Z', 'M8 7.5v3.5M8 5.25h.01']);
export const successIcon = () => icon(['M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Z', 'm5.5 8.2 1.8 1.8 3.2-3.6']);
export const warningIcon = () =>
  icon([
    'M7.15 2.75a1 1 0 0 1 1.7 0l5.1 8.85a1 1 0 0 1-.86 1.5H2.91a1 1 0 0 1-.86-1.5l5.1-8.85Z',
    'M8 6.2v3M8 11.1h.01',
  ]);
export const dangerIcon = () => icon(['M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Z', 'M8 5v3.5M8 10.9h.01']);
export const chevronLeftIcon = () => icon(['m9.5 4.5-3.5 3.5 3.5 3.5']);
export const chevronRightIcon = () => icon(['m6.5 4.5 3.5 3.5-3.5 3.5']);
export const calendarIcon = () => icon(['M2.75 4.25h10.5v9H2.75zM2.75 7h10.5M5.5 2.5v3M10.5 2.5v3']);
export const searchIcon = () =>
  icon(['M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm3.25-1.25L13.5 13.5']);
export const uploadIcon = () => icon(['M8 10.5v-7m-3 3 3-3 3 3M2.75 10.5v2.75h10.5V10.5']);
export const sortIcon = () => icon(['m5.5 6.5 2.5-2.5 2.5 2.5', 'm5.5 9.5 2.5 2.5 2.5-2.5']);
export const sortAscIcon = () => icon(['m5 9.5 3-3 3 3']);
export const sortDescIcon = () => icon(['m5 6.5 3 3 3-3']);

export function fieldLabel(parts: FieldParts, label: SlotContent): VNode | null {
  return isShown(label) ? h('label', toVueProps(parts.label), [label]) : null;
}

export function fieldMessages(
  parts: FieldParts,
  error: SlotContent,
  description: SlotContent
): Array<VNode | null> {
  return [
    isShown(error) ? h('span', toVueProps(parts.error), [error]) : null,
    isShown(description) ? h('span', toVueProps(parts.description), [description]) : null,
  ];
}

export interface OptionContent {
  value: string;
  label: string;
  description?: string;
}

export function optionRow<T extends OptionContent>(
  part: DomPartProps,
  item: T,
  selected: boolean,
  iconSlot: ((scope: { item: T }) => VNodeChild) | undefined
): VNode {
  return h('div', { key: item.value, ...toVueProps(part) }, [
    iconSlot?.({ item }),
    h('span', { 'data-scope': 'field', 'data-part': 'text' }, [
      h('span', item.label),
      item.description
        ? h('span', { 'data-scope': 'field', 'data-part': 'description' }, item.description)
        : null,
    ]),
    h('span', { 'data-scope': 'select', 'data-part': 'check' }, [selected ? checkIcon() : null]),
  ]);
}

/** The slot's only element, ignoring comments and blank text. */
export function singleElement(nodes: VNode[] | undefined): VNode | null {
  const elements: VNode[] = [];
  const collect = (list: VNode[]) => {
    for (const node of list) {
      if (node.type === Comment) continue;
      if (node.type === Text && String(node.children).trim() === '') continue;
      if (node.type === Fragment && Array.isArray(node.children)) collect(node.children as VNode[]);
      else elements.push(node);
    }
  };
  collect(nodes ?? []);
  return elements.length === 1 ? elements[0]! : null;
}
