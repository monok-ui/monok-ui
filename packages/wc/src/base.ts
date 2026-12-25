/**
 * Non-destructive SSR-safe base class helper so importing `@monok-ui/wc`
 * never touches `HTMLElement` at module evaluation time in Node/SSR.
 */
export const SafeHTMLElement: typeof HTMLElement =
  typeof HTMLElement !== 'undefined'
    ? HTMLElement
    : (class {} as unknown as typeof HTMLElement);

export function defineCustomElementOnce(
  tagName: string,
  ctor: CustomElementConstructor
): boolean {
  if (typeof customElements === 'undefined') return false;
  if (customElements.get(tagName)) return false;
  customElements.define(tagName, ctor);
  return true;
}
