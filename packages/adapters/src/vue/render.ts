import { Comment, Fragment, Text, type VNode, type VNodeChild } from 'vue';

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
