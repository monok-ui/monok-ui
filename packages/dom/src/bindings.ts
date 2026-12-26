/** Imperative counterparts of rendering, for adapters that own real elements instead of a virtual tree. */
import type { FloatingAlign, FloatingSide } from '@monok-ui/core';
import { OVERLAY_POLICY } from './controls.js';
import { bindFloating, FLOATING_STYLE, type FloatingPoint } from './floating.js';
import type { DomPartProps } from './normalize.js';
import { getOverlayManager, type OverlayDismissReason } from './overlay-manager.js';

/** Form state lives in properties. The attributes only hold the default the browser resets to. */
const PROPERTIES = new Set(['value', 'checked']);

function write(element: HTMLElement, name: string, value: unknown): void {
  if (PROPERTIES.has(name) && /^(INPUT|TEXTAREA)$/.test(element.tagName)) {
    const input = element as HTMLInputElement;
    if (name === 'checked') input.checked = value === true;
    else if (input.type === 'checkbox' || input.type === 'radio') input.setAttribute('value', String(value ?? 'on'));
    else if (input.value !== String(value ?? '')) input.value = String(value ?? '');
  } else if (value === undefined || value === null || value === false) {
    element.removeAttribute(name);
  } else {
    element.setAttribute(name, value === true ? '' : String(value));
  }
}

export interface PartBinding {
  update(next: DomPartProps): void;
  destroy(): void;
}

/** Keeps an element in step with a part. Of the attributes, only those that changed are written. */
export function createPartBinding(element: HTMLElement): PartBinding {
  let current: DomPartProps = { attrs: {} };
  const listeners = new Map<string, (event: Event) => void>();
  // Typed text can be rejected before the next render. The value then looks unchanged, but the field
  // still shows the text. A value the app sets on the element fires no event, and stays.
  let typed = false;
  return {
    update(next) {
      for (const name of Object.keys(current.attrs)) {
        if (!(name in next.attrs)) write(element, name, undefined);
      }
      for (const [name, value] of Object.entries(next.attrs)) {
        const changed = value !== current.attrs[name] || !(name in current.attrs);
        if (changed || (name === 'value' && typed)) write(element, name, value);
      }
      for (const name of Object.keys(next.events ?? {})) {
        if (listeners.has(name)) continue;
        const listener = (event: Event) => {
          current.events?.[name]?.(event);
          if (name === 'input') typed = true;
        };
        listeners.set(name, listener);
        element.addEventListener(name, listener);
      }
      current = next;
      typed = false;
    },
    destroy() {
      for (const [name, listener] of listeners) element.removeEventListener(name, listener);
      listeners.clear();
    },
  };
}

export interface PopupOptions {
  id: string;
  kind: keyof typeof OVERLAY_POLICY;
  open: boolean;
  anchor?: HTMLElement | null;
  /** Leave out for popups that position themselves, such as dialogs. */
  placement?: {
    side: FloatingSide;
    align: FloatingAlign;
    sideOffset: number;
    matchWidth?: boolean;
    /** Opens here instead of next to the anchor. A press on the anchor then closes the popup. */
    point?: FloatingPoint;
  };
  closeOnEscape?: boolean;
  initialFocus?: (element: HTMLElement) => HTMLElement | null | undefined;
  onRequestClose: (reason: OverlayDismissReason) => void;
}

/** Positions a mounted popup and registers it with the overlay stack while it is open. */
export function createPopupBinding(element: HTMLElement) {
  let latest: PopupOptions | null = null;
  let floatingKey: unknown[] = [];
  let layerKey: unknown[] = [];
  let stopFloating = () => {};
  let stopLayer = () => {};
  const changed = (previous: unknown[], next: unknown[]) =>
    previous.length !== next.length || next.some((value, index) => value !== previous[index]);

  return {
    update(options: PopupOptions): void {
      latest = options;
      const { id, kind, open, anchor, placement, closeOnEscape = true } = options;

      const nextFloating = placement
        ? [
            anchor,
            placement.side,
            placement.align,
            placement.sideOffset,
            placement.matchWidth,
            placement.point?.x,
            placement.point?.y,
          ]
        : [];
      if (changed(floatingKey, nextFloating)) {
        stopFloating();
        stopFloating = () => {};
        floatingKey = nextFloating;
        if (placement && anchor) {
          Object.assign(element.style, FLOATING_STYLE);
          stopFloating = bindFloating({ anchor, floating: element, ...placement });
        }
      }

      const nextLayer = [open, id, anchor, closeOnEscape];
      if (changed(layerKey, nextLayer)) {
        stopLayer();
        stopLayer = () => {};
        layerKey = nextLayer;
        if (open) {
          const opener = placement?.point ? undefined : anchor;
          stopLayer = getOverlayManager(element.ownerDocument).register({
            ...OVERLAY_POLICY[kind],
            id,
            closeOnEscape,
            contentEl: element,
            anchorEl: opener,
            returnFocusEl: opener,
            initialFocusEl: options.initialFocus?.(element),
            onRequestClose: (reason) => latest?.onRequestClose(reason),
          });
        }
      }
    },
    destroy(): void {
      stopFloating();
      stopLayer();
      floatingKey = [];
      layerKey = [];
    },
  };
}

const TRIGGER_TARGETS = 'button, a[href], input, summary';

/** The element that takes focus: the host itself, or the control a component rendered inside it. */
export function resolveTriggerElement(host: HTMLElement): HTMLElement {
  return host.matches(TRIGGER_TARGETS) ? host : host.querySelector<HTMLElement>(TRIGGER_TARGETS) ?? host;
}

const SCOPE_ATTRIBUTES = ['data-mk-design', 'data-mk-preset', 'data-mk-mode'] as const;
const DEFAULT_SCOPE = ['solid', 'crisp', 'light'] as const;

/**
 * Creates a container at the end of the page that keeps the theme of `origin`, and follows it
 * when it changes. Popups go in here so no scrolling panel can cut them off.
 */
export function createPortal(
  origin: Element | null,
  options: { exemptFromInert?: boolean } = {}
): { container: HTMLElement; destroy: () => void } {
  const doc = origin?.ownerDocument ?? document;
  const container = doc.createElement('div');
  container.setAttribute('data-mk-portal', '');
  if (options.exemptFromInert) container.setAttribute('data-mk-overlay-exempt', '');
  Object.assign(container.style, { position: 'absolute', top: '0px', insetInlineStart: '0px' });

  const scope = origin?.closest('[data-mk-design]') ?? null;
  // A theme on `<html>` or `<body>` already covers the container.
  const inherits = scope ? scope.contains(doc.body) : doc.body.closest('[data-mk-design]') !== null;
  const sync = () => {
    SCOPE_ATTRIBUTES.forEach((name, index) => {
      const value = scope ? scope.getAttribute(name) : DEFAULT_SCOPE[index]!;
      if (value === null) container.removeAttribute(name);
      else container.setAttribute(name, value);
    });
  };
  let observer: MutationObserver | null = null;
  if (!inherits) {
    sync();
    if (scope && typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(sync);
      observer.observe(scope, { attributes: true, attributeFilter: [...SCOPE_ATTRIBUTES] });
    }
  }
  doc.body.append(container);
  return {
    container,
    destroy() {
      observer?.disconnect();
      container.remove();
    },
  };
}
