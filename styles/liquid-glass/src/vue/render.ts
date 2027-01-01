import { h, type Slot, type VNode, type VNodeChild } from 'vue';
import type { DomPartProps, FieldParts } from '@monok-ui/dom';
import { isShown, type SlotContent } from '@monok-ui/adapters/vue';
import { checkIcon } from './icons.js';
import { partClass, toPartProps } from './theme.js';

export { isShown, type SlotContent };
export {
  chevronIcon,
  checkIcon,
  minusIcon,
  plusIcon,
  closeIcon,
  infoIcon,
  successIcon,
  warningIcon,
  dangerIcon,
  chevronLeftIcon,
  chevronRightIcon,
  calendarIcon,
  searchIcon,
  uploadIcon,
  sortIcon,
  sortAscIcon,
  sortDescIcon,
  sendArrowIcon,
  gripIcon,
  moveUpIcon,
  moveDownIcon,
  starIcon,
} from './icons.js';

export function slotOr(slot: Slot | undefined, fallback?: SlotContent): SlotContent {
  const content = slot?.();
  return content && isShown(content) ? content : fallback;
}

export function fieldLabel(parts: FieldParts, label: SlotContent): VNode | null {
  return isShown(label) ? h('label', toPartProps(parts.label), [label]) : null;
}

export function fieldMessages(
  parts: FieldParts,
  error: SlotContent,
  description: SlotContent
): Array<VNode | null> {
  return [
    isShown(error) ? h('span', toPartProps(parts.error), [error]) : null,
    isShown(description) ? h('span', toPartProps(parts.description), [description]) : null,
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
  return h('div', { key: item.value, ...toPartProps(part) }, [
    iconSlot?.({ item }),
    h('span', { 'data-scope': 'field', 'data-part': 'text', class: partClass('field', 'text') }, [
      h('span', item.label),
      item.description
        ? h('span', { 'data-scope': 'field', 'data-part': 'description', class: partClass('field', 'description') }, item.description)
        : null,
    ]),
    h('span', { 'data-scope': 'select', 'data-part': 'check', class: partClass('select', 'check') }, [
      selected ? checkIcon() : null,
    ]),
  ]);
}
