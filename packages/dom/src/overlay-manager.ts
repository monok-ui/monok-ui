import { isImeComposing } from './normalize.js';

export type OverlayDismissReason = 'escape' | 'outside-pointer';

export interface OverlayLayerConfig {
  id: string;
  contentEl?: HTMLElement | null;
  modal?: boolean;
  closeOnEscape?: boolean;
  lockScroll?: boolean;
  trapFocus?: boolean;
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

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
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

export interface OverlayManager {
  register(layer: OverlayLayerConfig): () => void;
  updateContentElement(id: string, contentEl: HTMLElement | null): void;
  getStackIds(): string[];
  getScrollLockCount(): number;
}

const NOOP_MANAGER: OverlayManager = {
  register: () => () => {},
  updateContentElement: () => {},
  getStackIds: () => [],
  getScrollLockCount: () => 0,
};

function createDocumentOverlayManager(doc: Document): OverlayManager {
  const stack: ActiveLayer[] = [];
  let scrollLockCount = 0;
  let savedBodyOverflow: string | null = null;
  let keydownBound = false;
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

    // Find topmost modal layer that has a mounted contentEl
    let topModal: ActiveLayer | undefined;
    for (let i = stack.length - 1; i >= 0; i -= 1) {
      const candidate = stack[i]!;
      if (candidate.modal !== false && candidate.contentEl) {
        topModal = candidate;
        break;
      }
    }
    if (!topModal) return;

    const hostBranch = findBodyBranch(doc, topModal.contentEl);
    if (!hostBranch) return;

    for (const child of Array.from(doc.body.children)) {
      if (!(child instanceof HTMLElement)) continue;
      if (child === hostBranch) continue;
      if (child.tagName === 'SCRIPT' || child.tagName === 'STYLE' || child.tagName === 'LINK') {
        continue;
      }
      const prevAriaHidden = child.getAttribute('aria-hidden');
      const prevInert = 'inert' in child ? Boolean((child as HTMLElement & { inert: boolean }).inert) : false;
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
      savedBodyOverflow = doc.body.style.overflow;
      doc.body.style.overflow = 'hidden';
    }
    scrollLockCount += 1;
  };

  const releaseScrollLock = () => {
    if (scrollLockCount <= 0) return;
    scrollLockCount -= 1;
    if (scrollLockCount === 0 && doc.body) {
      doc.body.style.overflow = savedBodyOverflow ?? '';
      savedBodyOverflow = null;
    }
  };

  const focusLayer = (layer: ActiveLayer) => {
    const el = layer.contentEl;
    if (!el) return;
    if (doc.activeElement && el.contains(doc.activeElement)) return;
    const focusables = getFocusableElements(el);
    if (focusables.length > 0) {
      focusables[0]!.focus?.();
    } else {
      el.focus?.();
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const top = stack[stack.length - 1];
    if (!top) return;

    if (event.key === 'Escape') {
      if (isImeComposing(event)) return;
      event.stopPropagation();
      if (top.closeOnEscape !== false) {
        top.onRequestClose('escape');
      }
      return;
    }

    if (event.key === 'Tab' && top.trapFocus !== false && top.contentEl) {
      const focusables = getFocusableElements(top.contentEl);
      if (focusables.length === 0) {
        event.preventDefault();
        top.contentEl.focus?.();
        return;
      }
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = doc.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !top.contentEl.contains(active)) {
          event.preventDefault();
          last.focus?.();
        }
      } else {
        if (!active || active === last || !top.contentEl.contains(active)) {
          event.preventDefault();
          first.focus?.();
        }
      }
    }
  };

  const ensureKeydownListener = () => {
    if (keydownBound) return;
    const target = doc.defaultView ?? doc;
    target.addEventListener('keydown', onKeyDown as EventListener);
    keydownBound = true;
  };

  const maybeDetachKeydownListener = () => {
    if (!keydownBound || stack.length > 0) return;
    const target = doc.defaultView ?? doc;
    target.removeEventListener('keydown', onKeyDown as EventListener);
    keydownBound = false;
  };

  return {
    register(config) {
      const existingIdx = stack.findIndex((item) => item.id === config.id);
      let preservedReturnFocus: HTMLElement | null = null;
      if (existingIdx >= 0) {
        const [existing] = stack.splice(existingIdx, 1);
        preservedReturnFocus = existing?.returnFocusTo ?? null;
        if (existing?.lockedScroll) releaseScrollLock();
      }

      const returnFocusTo =
        preservedReturnFocus ??
        (doc.activeElement instanceof HTMLElement ? doc.activeElement : null);
      const shouldLock = config.lockScroll !== false;
      const entry: ActiveLayer = {
        ...config,
        returnFocusTo,
        lockedScroll: shouldLock,
      };

      stack.push(entry);
      if (shouldLock) acquireScrollLock();
      ensureKeydownListener();
      syncInertBackground();
      if (entry.trapFocus !== false) {
        focusLayer(entry);
      }

      let active = true;
      return () => {
        if (!active) return;
        active = false;
        const idx = stack.findIndex((item) => item.id === entry.id);
        if (idx >= 0) {
          stack.splice(idx, 1);
        }
        if (entry.lockedScroll) {
          releaseScrollLock();
        }
        syncInertBackground();
        maybeDetachKeydownListener();

        const nextTop = stack[stack.length - 1];
        if (nextTop && nextTop.trapFocus !== false) {
          focusLayer(nextTop);
        } else if (entry.returnFocusTo && entry.returnFocusTo.isConnected) {
          entry.returnFocusTo.focus?.();
        }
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
  };
}

const managersByDoc = new WeakMap<Document, OverlayManager>();

/**
 * Returns the per-document shared OverlayManager coordinating Escape routing,
 * ref-counted scroll locking, focus trapping, focus restoration, and background `inert`
 * across all components and Design Packs on the same page.
 */
export function getOverlayManager(doc?: Document): OverlayManager {
  const resolvedDoc = doc ?? (typeof document !== 'undefined' ? document : undefined);
  if (!resolvedDoc) return NOOP_MANAGER;

  let manager = managersByDoc.get(resolvedDoc);
  if (!manager) {
    manager = createDocumentOverlayManager(resolvedDoc);
    managersByDoc.set(resolvedDoc, manager);
  }
  return manager;
}
