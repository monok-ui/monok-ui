"use client";

import { joinIds } from "@monok-ui/dom";
import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { cx } from "./internal/cx.js";
import { dirOf, themeOf, useLayer } from "./internal/layer.js";
import { useLayout } from "./internal/layout.js";

export interface TooltipProps {
  /** A few words about what it's on. */
  title: ReactNode;
  /** One element that takes a ref, such as a Button. */
  children: ReactElement;
  /** Turned over where there's no room. */
  placement?: "top" | "bottom";
  /** How long the pointer rests before it shows, in ms. 300 by default; the keyboard's focus shows it at once. */
  delay?: number;
  /** A class for the tooltip. */
  className?: string;
  /** Styles for the tooltip. */
  style?: CSSProperties;
}

const GAP = 6;
const EDGE = 8;
const HIDE_DELAY = 120;

function chainEvent<E>(user: unknown, own: (event: E) => void): (event: E) => void {
  return (event: E) => {
    if (typeof user === "function") (user as (e: E) => void)(event);
    own(event);
  };
}

function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return false;
  }
}

/** A short note beside the element under the pointer or keyboard focus. Touch never opens it. */
export function Tooltip({ title, children, placement = "top", delay = 300, className, style }: TooltipProps) {
  const id = useId();
  const anchorRef = useRef<HTMLElement | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const showTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<"top" | "bottom">(placement);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);

  const hasTitle = title !== undefined && title !== null && title !== false && title !== "";
  const shown = open && hasTitle;

  const clearTimers = useCallback(() => {
    clearTimeout(showTimer.current);
    clearTimeout(hideTimer.current);
    showTimer.current = undefined;
    hideTimer.current = undefined;
  }, []);

  const hideNow = useCallback(() => {
    clearTimers();
    setOpen(false);
  }, [clearTimers]);

  const scheduleShow = useCallback(() => {
    clearTimeout(hideTimer.current);
    hideTimer.current = undefined;
    clearTimeout(showTimer.current);
    const wait = Number.isFinite(delay) ? Math.max(0, delay) : 300;
    showTimer.current = setTimeout(() => {
      showTimer.current = undefined;
      setOpen(true);
    }, wait);
  }, [delay]);

  const scheduleHide = useCallback(() => {
    clearTimeout(showTimer.current);
    showTimer.current = undefined;
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      hideTimer.current = undefined;
      setOpen(false);
    }, HIDE_DELAY);
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    if (!hasTitle && open) hideNow();
  }, [hasTitle, open, hideNow]);

  // Escape closes only the tooltip, leaving any dialog around it open.
  useLayer(shown, tipRef, hideNow, { anchor: anchorRef });

  const place = useCallback(() => {
    const anchor = anchorRef.current;
    const tip = tipRef.current;
    if (!anchor || !tip) return;

    const aRect = anchor.getBoundingClientRect();
    // As it's laid out, not as it's drawn: it grows as it comes in.
    const tRect = { width: tip.offsetWidth, height: tip.offsetHeight };
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const above = aRect.top - GAP - EDGE;
    const below = vh - aRect.bottom - GAP - EDGE;

    let nextSide: "top" | "bottom" = placement;
    if (placement === "top" && tRect.height > above && below > above) nextSide = "bottom";
    else if (placement === "bottom" && tRect.height > below && above > below) nextSide = "top";

    const rawTop = nextSide === "top" ? aRect.top - tRect.height - GAP : aRect.bottom + GAP;
    const rawLeft = aRect.left + aRect.width / 2 - tRect.width / 2;
    const maxTop = Math.max(EDGE, vh - tRect.height - EDGE);
    const maxLeft = Math.max(EDGE, vw - tRect.width - EDGE);

    setSide(nextSide);
    setCoords({
      top: Math.min(maxTop, Math.max(EDGE, rawTop)),
      left: Math.min(maxLeft, Math.max(EDGE, rawLeft)),
    });
  }, [placement]);

  useLayout(() => {
    if (!shown) {
      setCoords(null);
      return;
    }
    place();
    const onResize = () => place();
    const onScroll = () => hideNow();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [shown, place, hideNow, title]);

  const child = children as ReactElement<Record<string, unknown>>;
  const childProps = child.props;
  const childLabel =
    typeof childProps["aria-label"] === "string"
      ? childProps["aria-label"]
      : shown
        ? anchorRef.current?.getAttribute("aria-label")
        : undefined;
  const sameAsLabel = typeof title === "string" && typeof childLabel === "string" && title === childLabel;
  const existingDescribedBy = typeof childProps["aria-describedby"] === "string" ? childProps["aria-describedby"] : undefined;
  const describedBy = shown && !sameAsLabel ? joinIds(existingDescribedBy, id) : existingDescribedBy;

  const trigger = cloneElement(child, {
    "aria-describedby": describedBy,
    onPointerEnter: chainEvent<PointerEvent<HTMLElement>>(childProps["onPointerEnter"], (event) => {
      if (event.pointerType === "touch") return;
      anchorRef.current = event.currentTarget;
      if (open) {
        clearTimeout(hideTimer.current);
        hideTimer.current = undefined;
        return;
      }
      scheduleShow();
    }),
    onPointerLeave: chainEvent<PointerEvent<HTMLElement>>(childProps["onPointerLeave"], (event) => {
      if (event.pointerType === "touch") return;
      scheduleHide();
    }),
    onPointerDown: chainEvent<PointerEvent<HTMLElement>>(childProps["onPointerDown"], () => {
      hideNow();
    }),
    onFocus: chainEvent<FocusEvent<HTMLElement>>(childProps["onFocus"], (event) => {
      anchorRef.current = event.currentTarget;
      if (!isFocusVisible(event.currentTarget)) return;
      clearTimers();
      setOpen(true);
    }),
    onBlur: chainEvent<FocusEvent<HTMLElement>>(childProps["onBlur"], () => {
      hideNow();
    }),
  });

  const target = typeof document !== "undefined" ? document.body : null;
  const portal =
    shown && target
      ? createPortal(
          <div
            ref={tipRef}
            id={id}
            role="tooltip"
            className={cx("mk-glass mk-glass-tooltip", className)}
            data-placement={side}
            data-theme={themeOf(anchorRef.current, target)}
            dir={dirOf(anchorRef.current, target)}
            style={{
              ...style,
              top: coords ? `${coords.top}px` : "0px",
              left: coords ? `${coords.left}px` : "0px",
              visibility: coords ? undefined : "hidden",
            }}
            onPointerEnter={(event) => {
              if (event.pointerType === "touch") return;
              clearTimeout(hideTimer.current);
              hideTimer.current = undefined;
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "touch") return;
              scheduleHide();
            }}
          >
            {title}
          </div>,
          target,
        )
      : null;

  return (
    <>
      {trigger}
      {portal}
    </>
  );
}
