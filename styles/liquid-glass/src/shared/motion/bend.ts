/** Writes what a spring says to an element, and gives the element its own styles back at the end. */
import type { Flex } from './flex.js';

const driven = 'data-mk-driven';

/** While it is driven, the stylesheet has no transitions on it. */
export function drive(element: HTMLElement): () => void {
  element.setAttribute(driven, '');
  return () => element.removeAttribute(driven);
}

export function clear(element: HTMLElement, ...names: string[]): void {
  for (const name of names) element.style.removeProperty(name);
}

export function bend(element: HTMLElement, { scaleX, scaleY, x, y }: Pick<Flex, 'scaleX' | 'scaleY' | 'x' | 'y'>): void {
  element.style.setProperty('scale', `${scaleX.value} ${scaleY.value}`);
  element.style.setProperty('translate', `${x.value * scaleX.value}px ${y.value * scaleY.value}px`);
}
