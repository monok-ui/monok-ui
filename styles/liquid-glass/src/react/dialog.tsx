"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type ReactNode,
  type RefAttributes,
  type RefObject,
} from "react";

import { useHydrated } from "@monok-ui/adapters/react";
import { createPortal } from "react-dom";

import { cx } from "./internal/cx.js";
import { present, useSurroundings } from "./internal/layer.js";
import { AHEAD, hide, useAhead } from "./internal/modal.js";
import { useRefraction } from "./internal/refraction.js";
import { createSpring } from "./internal/spring.js";

export interface DialogProps extends Omit<HTMLAttributes<HTMLDialogElement>, "title"> {
  /** Whether it's open, when controlled. */
  open?: boolean;
  /** Whether it starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called as it asks to open or close: Escape and a press outside ask it to close. */
  onOpenChange?: (open: boolean) => void;
  /** What it asks or says, in a line. Names the dialog. */
  title?: ReactNode;
  /** More about it, under the title. */
  description?: ReactNode;
  /** The buttons along its bottom edge, the one to press last. */
  actions?: ReactNode;
  /** Whether Escape or a press outside closes it. An alert that needs an answer isn't. */
  dismissible?: boolean;
  /** What it holds. */
  children?: ReactNode;
}

export interface Latest {
  open: boolean;
  dismissible: boolean;
  ask(open: boolean): void;
  left(): void;
  drawn(): void;
}

export function Card({
  dialog,
  latest,
  ahead,
  open,
  className,
  children,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  latest: RefObject<Latest>;
  /** Whether it's only being drawn ahead of its first opening: empty, unseen, and gone once it has come in. */
  ahead: boolean;
  open: boolean;
  className?: string;
  children: ReactNode;
}): ReactNode {
  const cardRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const shown = useRef<((open: boolean) => void) | null>(null);
  const id = useId();
  // Opened over another, it's the same glass on the same glass: it takes a surface of its own (see
  // [data-over]), marked before its glass is first drawn.
  useLayoutEffect(() => {
    // The dialog's own ref isn't set until after this.
    const root = cardRef.current!.closest("dialog")!;
    if (!ahead && !root.open) root.toggleAttribute("data-over", root.ownerDocument.querySelector("dialog.mk-glass-dialog[open]") != null);
  }, []);
  useRefraction(cardRef);

  useEffect(() => {
    const root = dialog.current!;
    const card = cardRef.current!;
    const scrim = scrimRef.current!;
    // Asked once: not again by a second press or key while it's on its way out.
    const outside = () => void (latest.current.dismissible && latest.current.open && latest.current.ask(false));
    const release = ahead ? () => {} : present(root, id, outside);
    let leaving = false;
    let gone = false;

    // As a macOS alert, it swells into place as it comes into view, and
    // shrinks away quicker than it came.
    const spring = createSpring(0, 520, 42, (value) => {
      const t = Math.min(1, Math.max(0, value));
      card.style.opacity = String(Math.min(1, t / 0.6));
      card.style.transform = value === 1 ? "" : `scale(${0.92 + 0.08 * value})`;
      scrim.style.opacity = String(t);
      // Gone once it can't be made out, not when the spring has crept its
      // last fraction: the page is held until then.
      if (leaving && value < 0.02 && !gone) {
        gone = true;
        release();
        latest.current.left();
      }
    });

    if (ahead) {
      const show = hide(root);
      let step = 0;
      let frame = requestAnimationFrame(function next() {
        if (step === AHEAD) return latest.current.drawn();
        spring.set(++step / AHEAD, true);
        frame = requestAnimationFrame(next);
      });
      return () => {
        cancelAnimationFrame(frame);
        spring.stop();
        show();
      };
    }

    shown.current = (now) => {
      leaving = !now;
      if (leaving) spring.tune(900, 60);
      else spring.tune(520, 42);
      spring.set(now ? 1 : 0);
    };
    spring.paint();
    shown.current(latest.current.open);

    // Closed some other way, as by a form of the method "dialog", it says so.
    // The event comes late: by then the dialog may be showing again.
    const shut = () => {
      if (gone || root.open) return;
      gone = true;
      release();
      if (latest.current.open) latest.current.ask(false);
      latest.current.left();
    };
    root.addEventListener("close", shut);
    scrim.addEventListener("click", outside);

    return () => {
      shown.current = null;
      gone = true;
      spring.stop();
      root.removeEventListener("close", shut);
      scrim.removeEventListener("click", outside);
      release();
    };
  }, [dialog, latest, ahead, id]);

  useEffect(() => shown.current?.(open), [open]);

  return (
    <>
      <div ref={scrimRef} className="mk-glass-dialog-scrim" />
      <div ref={cardRef} className={cx("mk-glass mk-glass-glass mk-glass-dialog-card", className)}>
        {children}
      </div>
    </>
  );
}

/**
 * A card of glass in the middle of the window that asks or says one thing,
 * as a macOS alert does, and holds the page until it's answered.
 */
export const Dialog: ForwardRefExoticComponent<DialogProps & RefAttributes<HTMLDialogElement>> = /* @__PURE__ */ forwardRef<
  HTMLDialogElement,
  DialogProps
>(function Dialog(
  { open: controlled, defaultOpen = false, onOpenChange, title, description, actions, dismissible = true, children, className, ...props },
  forwardedRef,
) {
  const ref = useRef<HTMLDialogElement>(null);
  const from = useRef<HTMLSpanElement>(null);
  const hydrated = useHydrated();
  useImperativeHandle(forwardedRef, () => ref.current!);
  const id = useId();
  const [own, setOwn] = useState(defaultOpen);
  const open = controlled ?? own;
  // In the page from when it opens until it has shrunk away.
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);
  const [ahead, drawn] = useAhead(from, shown, "dialog", className);

  const around = useSurroundings(from, shown || ahead);

  const latest = useRef<Latest>(null!);
  latest.current = {
    open,
    dismissible,
    ask(next) {
      if (controlled === undefined) setOwn(next);
      onOpenChange?.(next);
    },
    left: () => setShown(false),
    drawn,
  };

  return (
    <>
      <span ref={from} hidden />
      {hydrated &&
        (shown || ahead) &&
        createPortal(
          <dialog
            key={shown ? "shown" : "ahead"}
            ref={ref}
            tabIndex={-1}
            aria-modal="true"
            {...around}
            role={dismissible ? undefined : "alertdialog"}
            aria-labelledby={title == null ? undefined : `${id}-title`}
            aria-describedby={description == null ? undefined : `${id}-description`}
            className={cx("mk-glass mk-glass-dialog", className)}
            {...props}
          >
            {ahead && <Card key="ahead" dialog={ref} latest={latest} ahead open={false} children={null} />}
            {shown && (
              <Card key="shown" dialog={ref} latest={latest} ahead={false} open={open}>
                {title != null && (
                  <h2 id={`${id}-title`} className="mk-glass-dialog-title">
                    {title}
                  </h2>
                )}
                {description != null && (
                  <p id={`${id}-description`} className="mk-glass-dialog-description">
                    {description}
                  </p>
                )}
                {children}
                {actions != null && <div className="mk-glass-dialog-actions">{actions}</div>}
              </Card>
            )}
          </dialog>,
          document.body,
        )}
    </>
  );
});
