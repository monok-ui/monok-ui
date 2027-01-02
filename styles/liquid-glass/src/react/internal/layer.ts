import { getOverlayManager, type OverlayDismissReason } from "@monok-ui/dom/overlay-manager";
import { useEffect, useId, useRef, useSyncExternalStore, type RefObject } from "react";

import { onThemeChange } from "./refraction.js";

/** The `data-theme` around `at` that `target`, where a popup of its goes, isn't under as well. */
export function themeOf(at: Element | null | undefined, target: Element): string | undefined {
  const themed = at?.closest("[data-theme]");
  return themed && !themed.contains(target) ? (themed.getAttribute("data-theme") ?? undefined) : undefined;
}

/** Which way text runs at `at`, where it runs the other way at `target`. */
export function dirOf(at: Element | null | undefined, target: Element): "ltr" | "rtl" | undefined {
  const dir = at ? getComputedStyle(at).direction : "";
  return (dir === "ltr" || dir === "rtl") && dir !== getComputedStyle(target).direction ? dir : undefined;
}

/** What a dialog takes with it from the place it's written in to the end of the page, kept up with as that changes. */
export function useSurroundings(from: RefObject<Element | null>, there: boolean): { "data-theme"?: string; dir?: "ltr" | "rtl" } {
  const read = () => (there ? `${themeOf(from.current, document.body) ?? ""}|${dirOf(from.current, document.body) ?? ""}` : "|");
  const [theme, dir] = useSyncExternalStore(onThemeChange, read, () => "|").split("|");
  return { "data-theme": theme || undefined, dir: (dir || undefined) as "ltr" | "rtl" | undefined };
}

/**
 * Tells the page's overlay stack of a popup for as long as it's open, so that
 * Escape and a press outside reach the topmost one only, whichever work it's
 * of, and a modal under it leaves it within reach. A popup moves the focus
 * itself. `outside` has a press outside ask it to close.
 */
export function useLayer(
  open: boolean,
  content: RefObject<HTMLElement | null>,
  close: (reason: OverlayDismissReason) => void,
  { anchor, outside = false }: { anchor?: RefObject<HTMLElement | null>; outside?: boolean } = {},
): void {
  const id = useId();
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    if (!open) return;
    return getOverlayManager().register({
      id,
      contentEl: content.current,
      anchorEl: anchor?.current,
      modal: false,
      trapFocus: false,
      lockScroll: false,
      restoreFocus: false,
      closeOnOutsidePointer: outside,
      onRequestClose: (reason) => latest.current(reason),
    });
  }, [id, open, content, anchor, outside]);
}

const FOCUSABLE = "a[href], button, input:not([type='hidden']), select, textarea, [tabindex]:not([tabindex='-1'])";

/**
 * Shows a dialog over the page and holds the page until what it returns is
 * called. It isn't shown with `showModal`: a browser then puts it over
 * everything and makes the rest of the page inert, so a popup of another work
 * opened from inside it could be neither seen nor pressed.
 */
export function present(root: HTMLDialogElement, id: string, escape: () => void): () => void {
  root.open = true;
  // The grabber is there to be dragged: the focus goes to what a sheet holds, or to the sheet itself.
  const first = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].find(
    (element) => !element.matches(":disabled, .mk-glass-sheet-handle, .mk-glass-scroller") && !element.closest("[inert], [hidden]"),
  );
  const release = getOverlayManager(root.ownerDocument).register({
    id,
    contentEl: root,
    initialFocusEl: root.querySelector<HTMLElement>("[autofocus]") ?? first ?? root,
    onRequestClose: escape,
  });
  return () => {
    root.open = false;
    release();
  };
}
