export type CanonicalAttrs = Record<string, string | number | boolean | undefined>;
export interface CanonicalEvents {
  [key: string]: ((event: any) => void) | undefined;
}

/**
 * Returns true while an IME (Chinese/Japanese/Korean) composition session is active.
 * Checks both DOM `isComposing` / React `nativeEvent.isComposing` and legacy `keyCode === 229`
 * (Base UI / WAI-ARIA recommended guard against premature Enter/Escape/Arrow triggers).
 */
export function isImeComposing(event: {
  isComposing?: boolean;
  keyCode?: number;
  nativeEvent?: { isComposing?: boolean; keyCode?: number };
}): boolean {
  return Boolean(
    event.isComposing ||
      event.nativeEvent?.isComposing ||
      event.keyCode === 229 ||
      event.nativeEvent?.keyCode === 229
  );
}

export interface DomPartProps {
  attrs: CanonicalAttrs;
  events?: CanonicalEvents;
}

const REACT_ATTR_MAP: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  minlength: 'minLength',
  inputmode: 'inputMode',
  autocomplete: 'autoComplete',
  autocapitalize: 'autoCapitalize',
  spellcheck: 'spellCheck',
  enterkeyhint: 'enterKeyHint',
  colspan: 'colSpan',
};

const REACT_EVENT_MAP: Record<string, string> = {
  click: 'onClick',
  keydown: 'onKeyDown',
  keyup: 'onKeyUp',
  pointerdown: 'onPointerDown',
  pointerup: 'onPointerUp',
  pointerenter: 'onPointerEnter',
  pointerleave: 'onPointerLeave',
  pointermove: 'onPointerMove',
  pointercancel: 'onPointerCancel',
  contextmenu: 'onContextMenu',
  mousedown: 'onMouseDown',
  transitionend: 'onTransitionEnd',
  focus: 'onFocus',
  blur: 'onBlur',
  focusin: 'onFocus',
  focusout: 'onBlur',
  input: 'onInput',
  change: 'onChange',
  paste: 'onPaste',
  dragenter: 'onDragEnter',
  dragover: 'onDragOver',
  dragleave: 'onDragLeave',
  drop: 'onDrop',
  scroll: 'onScroll',
  compositionstart: 'onCompositionStart',
  compositionend: 'onCompositionEnd',
};

const VUE_EVENT_MAP: Record<string, string> = {
  click: 'onClick',
  keydown: 'onKeydown',
  keyup: 'onKeyup',
  pointerdown: 'onPointerdown',
  pointerup: 'onPointerup',
  pointerenter: 'onPointerenter',
  pointerleave: 'onPointerleave',
  pointermove: 'onPointermove',
  pointercancel: 'onPointercancel',
  contextmenu: 'onContextmenu',
  mousedown: 'onMousedown',
  transitionend: 'onTransitionend',
  focus: 'onFocus',
  blur: 'onBlur',
  focusin: 'onFocusin',
  focusout: 'onFocusout',
  input: 'onInput',
  change: 'onChange',
  paste: 'onPaste',
  scroll: 'onScroll',
  compositionstart: 'onCompositionstart',
  compositionend: 'onCompositionend',
};

/**
 * Normalizes framework-agnostic DOM part props to React JSX props.
 */
export function toReactProps(part: DomPartProps): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(part.attrs)) {
    if (v === undefined) continue;
    out[REACT_ATTR_MAP[k] ?? k] = v;
  }
  if (part.events) {
    for (const [ev, fn] of Object.entries(part.events)) {
      if (!fn) continue;
      out[REACT_EVENT_MAP[ev] ?? `on${ev[0]!.toUpperCase()}${ev.slice(1)}`] = fn;
    }
  }
  return out;
}

/**
 * Normalizes framework-agnostic DOM part props to Vue 3 `h()` / `v-bind` props.
 */
export function toVueProps(part: DomPartProps): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(part.attrs)) {
    if (v === undefined) continue;
    out[k] = v;
  }
  if (part.events) {
    for (const [ev, fn] of Object.entries(part.events)) {
      if (!fn) continue;
      out[VUE_EVENT_MAP[ev] ?? `on${ev[0]!.toUpperCase()}${ev.slice(1)}`] = fn;
    }
  }
  return out;
}
