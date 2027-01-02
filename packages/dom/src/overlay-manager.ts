import { isImeComposing } from './normalize.js';

export type OverlayDismissReason = 'escape' | 'outside-pointer';

export interface OverlayLayerConfig {
  id: string;
  contentEl?: HTMLElement | null;
  /** Element the layer belongs to. Pointer presses on it never count as outside presses. */
  anchorEl?: HTMLElement | null;
  modal?: boolean;
  closeOnEscape?: boolean;
  /** Request close when the pointer presses outside `contentEl` and `anchorEl`. */
  closeOnOutsidePointer?: boolean;
  lockScroll?: boolean;
  trapFocus?: boolean;
  /** Set `false` for layers that never take focus, such as tooltips and listboxes. */
  restoreFocus?: boolean;
  /** Element that receives focus on close. Defaults to the element focused at registration. */
  returnFocusEl?: HTMLElement | null;
  /** Element that receives focus on open. Defaults to the first focusable element. */
  initialFocusEl?: HTMLElement | null;
  onRequestClose: (reason: OverlayDismissReason) => void;
}

interface ActiveLayer extends OverlayLayerConfig {
  returnFocusTo: HTMLElement | null;
  lockedScroll: boolean;
}

interface SavedInertState {
  ariaHidden: string | null;
  inert: boolean;
}

/** Body children carrying this attribute stay reachable while a modal layer is open. */
const EXEMPT_ATTRIBUTE = 'data-mk-overlay-exempt';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/** Whether the element can take the focus as far as its looks go. A browser refuses it to what is not shown. */
function isShown(el: HTMLElement): boolean {
  if (el.checkVisibility) return el.checkVisibility({ visibilityProperty: true });
  const view = el.ownerDocument.defaultView;
  if (!view) return true;
  if (view.getComputedStyle(el).visibility === 'hidden') return false;
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    if (view.getComputedStyle(node).display === 'none') return false;
  }
  return true;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) =>
      !el.hasAttribute('disabled') &&
      el.getAttribute('aria-hidden') !== 'true' &&
      el.getAttribute('tabindex') !== '-1' &&
      !el.closest('[hidden], [inert]') &&
      isShown(el)
  );
}

function findBodyBranch(doc: Document, el: HTMLElement | null | undefined): HTMLElement | null {
  if (!el || !doc.body) return null;
  let curr: HTMLElement | null = el;
  while (curr && curr.parentElement && curr.parentElement !== doc.body) {
    curr = curr.parentElement;
  }
  return curr && curr.parentElement === doc.body ? curr : null;
}

/**
 * Per-document overlay stack interface.
 *
 * This interface may only grow: a page can run a manager created by an older copy of
 * `@monok-ui/dom`, so code calling a method added later must check that it exists first.
 */
export interface OverlayManager {
  register(layer: OverlayLayerConfig): () => void;
  updateContentElement(id: string, contentEl: HTMLElement | null): void;
  getStackIds(): string[];
  getScrollLockCount(): number;
  /** Id of the layer that was on top when the current pointer press began. */
  getPointerDownLayerId(): string | null;
}

const NOOP_MANAGER: OverlayManager = {
  register: () => () => {},
  updateContentElement: () => {},
  getStackIds: () => [],
  getScrollLockCount: () => 0,
  getPointerDownLayerId: () => null,
};

function createDocumentOverlayManager(doc: Document): OverlayManager {
  const stack: ActiveLayer[] = [];
  let scrollLockCount = 0;
  let savedBodyStyle: { overflow: string; paddingRight: string } | null = null;
  let listenersBound = false;
  let pointerDownLayerId: string | null = null;
  /** The control under the last pointer press. */
  let lastPressed: HTMLElement | null = null;
  const inertSaved = new Map<HTMLElement, SavedInertState>();

  const restoreAllInert = () => {
    for (const [el, saved] of inertSaved.entries()) {
      if (saved.ariaHidden === null) el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden', saved.ariaHidden);
      if ('inert' in el) {
        (el as HTMLElement & { inert: boolean }).inert = saved.inert;
      }
    }
    inertSaved.clear();
  };

  const syncInertBackground = () => {
    restoreAllInert();
    if (!doc.body) return;

    let modalIndex = -1;
    for (let i = stack.length - 1; i >= 0; i -= 1) {
      const candidate = stack[i]!;
      if (candidate.modal !== false && candidate.contentEl) {
        modalIndex = i;
        break;
      }
    }
    if (modalIndex === -1) return;

    // The modal itself and every layer opened above it (a select inside a dialog) stay reachable.
    const reachable = new Set<HTMLElement>();
    for (const layer of stack.slice(modalIndex)) {
      const branch = findBodyBranch(doc, layer.contentEl);
      if (branch) reachable.add(branch);
    }
    if (reachable.size === 0) return;

    for (const child of Array.from(doc.body.children)) {
      if (!(child instanceof HTMLElement)) continue;
      if (reachable.has(child) || child.hasAttribute(EXEMPT_ATTRIBUTE)) continue;
      if (child.tagName === 'SCRIPT' || child.tagName === 'STYLE' || child.tagName === 'LINK') {
        continue;
      }
      const prevAriaHidden = child.getAttribute('aria-hidden');
      const prevInert =
        'inert' in child ? Boolean((child as HTMLElement & { inert: boolean }).inert) : false;
      inertSaved.set(child, { ariaHidden: prevAriaHidden, inert: prevInert });
      child.setAttribute('aria-hidden', 'true');
      if ('inert' in child) {
        (child as HTMLElement & { inert: boolean }).inert = true;
      }
    }
  };

  const acquireScrollLock = () => {
    if (!doc.body) return;
    if (scrollLockCount === 0) {
      const { body, documentElement } = doc;
      savedBodyStyle = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
      const widthBefore = documentElement.clientWidth;
      body.style.overflow = 'hidden';
      // Fill the space the scrollbar leaves behind so the page does not jump sideways.
      const gained = documentElement.clientWidth - widthBefore;
      if (gained > 0) {
        const current = parseFloat(doc.defaultView?.getComputedStyle(body).paddingRight ?? '') || 0;
        body.style.paddingRight = `${current + gained}px`;
      }
    }
    scrollLockCount += 1;
  };

  const releaseScrollLock = () => {
    if (scrollLockCount <= 0) return;
    scrollLockCount -= 1;
    if (scrollLockCount === 0 && doc.body) {
      doc.body.style.overflow = savedBodyStyle?.overflow ?? '';
      doc.body.style.paddingRight = savedBodyStyle?.paddingRight ?? '';
      savedBodyStyle = null;
    }
  };

  const focusLayer = (layer: ActiveLayer) => {
    const el = layer.contentEl;
    if (!el) return;
    if (doc.activeElement && el.contains(doc.activeElement)) return;
    if (layer.initialFocusEl && layer.initialFocusEl.isConnected) {
      layer.initialFocusEl.focus?.();
      return;
    }
    const focusables = getFocusableElements(el);
    if (focusables.length > 0) {
      focusables[0]!.focus?.();
    } else {
      el.focus?.();
    }
  };

  /**
   * The element to return focus to. Safari gives a clicked button no focus and leaves it on the
   * page or a container around the button, so the pressed control counts instead.
   */
  const findOpener = (): HTMLElement | null => {
    const active = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
    const pressed = lastPressed?.isConnected ? lastPressed : null;
    return pressed && (!active || active.contains(pressed)) ? pressed : active;
  };

  const findTrappingLayer = (): ActiveLayer | undefined => {
    for (let i = stack.length - 1; i >= 0; i -= 1) {
      const layer = stack[i]!;
      if (layer.trapFocus !== false) return layer;
    }
    return undefined;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const top = stack[stack.length - 1];
    if (!top) return;

    if (event.key === 'Escape') {
      // A control that already used Escape (clearing a field) keeps the layer open.
      if (event.defaultPrevented || isImeComposing(event)) return;
      event.stopPropagation();
      if (top.closeOnEscape !== false) {
        top.onRequestClose('escape');
      }
      return;
    }

    if (event.key !== 'Tab' || event.defaultPrevented) return;
    const trap = findTrappingLayer();
    if (!trap || !trap.contentEl) return;

    const focusables = getFocusableElements(trap.contentEl);
    if (focusables.length === 0) {
      event.preventDefault();
      trap.contentEl.focus?.();
      return;
    }
    const first = focusables[0]!;
    const last = focusables[focusables.length - 1]!;
    const active = doc.activeElement as HTMLElement | null;
    const outside = !active || !trap.contentEl.contains(active);

    if (event.shiftKey) {
      if (outside || active === first || active === trap.contentEl) {
        event.preventDefault();
        last.focus?.();
      }
    } else if (outside || active === last) {
      event.preventDefault();
      first.focus?.();
    }
  };

  const onPointerDown = (event: Event) => {
    const target = event.target as Node | null;
    pointerDownLayerId = stack[stack.length - 1]?.id ?? null;
    if (target instanceof Element && target.closest(`[${EXEMPT_ATTRIBUTE}]`)) return;
    // Walk down from the top: each layer the press lands outside of may close, and the walk
    // stops at the first layer that contains the press or that blocks the page behind it.
    for (const layer of stack.slice().reverse()) {
      if (target && (layer.contentEl?.contains(target) || layer.anchorEl?.contains(target))) return;
      if (layer.closeOnOutsidePointer) layer.onRequestClose('outside-pointer');
      else if (layer.modal !== false) return;
    }
  };

  const bindListeners = () => {
    if (listenersBound) return;
    const target = doc.defaultView ?? doc;
    target.addEventListener('keydown', onKeyDown as EventListener);
    doc.addEventListener('pointerdown', onPointerDown, true);
    listenersBound = true;
  };

  const maybeUnbindListeners = () => {
    if (!listenersBound || stack.length > 0) return;
    const target = doc.defaultView ?? doc;
    target.removeEventListener('keydown', onKeyDown as EventListener);
    doc.removeEventListener('pointerdown', onPointerDown, true);
    listenersBound = false;
    pointerDownLayerId = null;
  };

  doc.addEventListener(
    'pointerdown',
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      lastPressed = target?.closest<HTMLElement>(FOCUSABLE_SELECTOR) ?? null;
    },
    { capture: true, passive: true }
  );

  return {
    register(config) {
      const existingIdx = stack.findIndex((item) => item.id === config.id);
      let preservedReturnFocus: HTMLElement | null = null;
      if (existingIdx >= 0) {
        const [existing] = stack.splice(existingIdx, 1);
        preservedReturnFocus = existing?.returnFocusTo ?? null;
        if (existing?.lockedScroll) {
          existing.lockedScroll = false;
          releaseScrollLock();
        }
      }

      const returnFocusTo =
        preservedReturnFocus ??
        config.returnFocusEl ??
        findOpener();
      const shouldLock = config.lockScroll !== false;
      const entry: ActiveLayer = {
        ...config,
        returnFocusTo,
        lockedScroll: shouldLock,
      };

      stack.push(entry);
      if (shouldLock) acquireScrollLock();
      bindListeners();
      syncInertBackground();
      if (entry.trapFocus !== false) {
        focusLayer(entry);
      }

      return () => {
        const idx = stack.indexOf(entry);
        if (idx === -1) return;
        stack.splice(idx, 1);
        if (entry.lockedScroll) {
          entry.lockedScroll = false;
          releaseScrollLock();
        }
        syncInertBackground();
        maybeUnbindListeners();

        if (entry.restoreFocus === false) return;
        // Focus that already moved on, for example with Tab, stays where the user put it.
        const active = doc.activeElement;
        const isLoose = !active || active === doc.body || Boolean(entry.contentEl?.contains(active));
        if (!isLoose) return;
        const trap = findTrappingLayer();
        const origin = entry.returnFocusTo;
        const canReturn =
          origin !== null &&
          origin.isConnected &&
          (!trap || !trap.contentEl || trap.contentEl.contains(origin));
        if (canReturn) origin.focus?.();
        else if (trap) focusLayer(trap);
      };
    },
    updateContentElement(id, contentEl) {
      const layer = stack.find((item) => item.id === id);
      if (!layer) return;
      if (layer.contentEl === contentEl) return;
      layer.contentEl = contentEl;
      syncInertBackground();
      if (stack[stack.length - 1] === layer && layer.trapFocus !== false) {
        focusLayer(layer);
      }
    },
    getStackIds() {
      return stack.map((item) => item.id);
    },
    getScrollLockCount() {
      return scrollLockCount;
    },
    getPointerDownLayerId() {
      return pointerDownLayerId;
    },
  };
}

const OVERLAY_MANAGER_KEY = Symbol.for('monok-ui.overlay-manager');

interface DocumentWithOverlayManager extends Document {
  [OVERLAY_MANAGER_KEY]?: OverlayManager;
}

/**
 * Returns the per-document shared OverlayManager coordinating Escape routing, outside presses,
 * ref-counted scroll locking, focus trapping, focus restoration, and background `inert`
 * across all components and works on the same page.
 *
 * Stored on the document under `Symbol.for('monok-ui.overlay-manager')` so separate installed
 * versions of `@monok-ui/dom` share a single manager instance.
 */
export function getOverlayManager(doc?: Document): OverlayManager {
  const resolvedDoc = doc ?? (typeof document !== 'undefined' ? document : undefined);
  if (!resolvedDoc) return NOOP_MANAGER;

  const keyedDoc = resolvedDoc as DocumentWithOverlayManager;
  let manager = keyedDoc[OVERLAY_MANAGER_KEY];
  if (!manager) {
    manager = createDocumentOverlayManager(resolvedDoc);
    Object.defineProperty(keyedDoc, OVERLAY_MANAGER_KEY, {
      value: manager,
      configurable: true,
      enumerable: false,
      writable: false,
    });
  }
  return manager;
}
