"use client";

import {
  Children,
  createContext,
  forwardRef,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
  type RefObject,
  useContext,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { X } from "lucide-react";
import { useHydrated } from "@monok-ui/adapters/react";
import { createPortal } from "react-dom";

import { MESSAGES } from "../shared/messages.js";
import { Button, type ButtonProps } from "./button.js";
import { Card, type Latest } from "./dialog.js";
import { cx } from "./internal/cx.js";
import { useSurroundings } from "./internal/layer.js";
import { useAhead } from "./internal/modal.js";
import { ScrollEdges } from "./internal/scroll.js";

export interface ModalProps extends Omit<HTMLAttributes<HTMLDialogElement>, "title"> {
  /** Whether it's open, when controlled. */
  open?: boolean;
  /** Whether it starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called as it asks to open or close: its close button, Escape and a press outside ask it to close. */
  onOpenChange?: (open: boolean) => void;
  /** What it's for, in its top bar. Names the modal. */
  title?: ReactNode;
  /** A button in its top corner that closes it. Left out with `false`. */
  closeButton?: boolean;
  /** What its close button is called. */
  closeLabel?: string;
  /** What sits in its top corner, as a Done button does. The close button then takes the other corner. */
  action?: ReactNode;
  /** The buttons along its bottom edge, the one to press last. */
  footer?: ReactNode;
  /** Whether Escape or a press outside closes it. Its close button always does. */
  dismissible?: boolean;
  /** The size of every Button, Input, Select, Stepper and Segmented Control inside that sets none: `sm` 28, `md` 32 or `lg` 40 px. */
  size?: "sm" | "md" | "lg";
  /** What it holds. */
  children?: ReactNode;
}

interface Within {
  /** The id its title takes, which names the modal. */
  title: string;
  /** What scrolls in it. */
  body: RefObject<HTMLDivElement | null>;
  /** Whether a bar lies over the top of what scrolls. */
  bar: boolean;
  close(): void;
}

const ModalContext = /* @__PURE__ */ createContext<Within | null>(null);

function useModal(part: string): Within {
  const modal = useContext(ModalContext);
  if (!modal) throw new Error(`${part} must be inside a Modal`);
  return modal;
}

/** The bar across its top, which what it holds scrolls under: a `ModalTitle`, a `ModalClose`, a `ModalAction`. */
export const ModalHeader: ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(function ModalHeader({ className, ...props }, ref) {
  return <div ref={ref} className={cx("mk-glass mk-glass-sheet-bar mk-glass-modal-bar", className)} {...props} />;
});

/** What it's for, in the middle of its header. Names the modal. */
export const ModalTitle: ForwardRefExoticComponent<HTMLAttributes<HTMLHeadingElement> & RefAttributes<HTMLHeadingElement>> = /* @__PURE__ */ forwardRef<
  HTMLHeadingElement,
  HTMLAttributes<HTMLHeadingElement>
>(function ModalTitle({ className, ...props }, ref) {
  const modal = useModal("ModalTitle");
  return <h2 ref={ref} id={modal.title} className={cx("mk-glass mk-glass-sheet-title", className)} {...props} />;
});

/** What sits in its header's far corner, as a Done button does. A close button beside it takes the other corner. */
export const ModalAction: ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(function ModalAction({ className, ...props }, ref) {
  return <div ref={ref} className={cx("mk-glass mk-glass-sheet-action", className)} {...props} />;
});

/** A button that closes it. With nothing in it, the cross for its header's corner; with a label, a button as any other. */
export const ModalClose: ForwardRefExoticComponent<ButtonProps & RefAttributes<HTMLButtonElement>> = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  ButtonProps
>(function ModalClose({ className, children, icon, onClick, ...props }, ref) {
  const modal = useModal("ModalClose");
  const cross = children == null && icon == null;
  return (
    <Button
      ref={ref}
      className={cx(cross && "mk-glass-sheet-close", className)}
      aria-label={cross ? MESSAGES.close : undefined}
      icon={
        cross ? (
          <X size={16} strokeWidth={1.75} absoluteStrokeWidth aria-hidden />
        ) : (
          icon
        )
      }
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) modal.close();
      }}
      {...props}
    >
      {children}
    </Button>
  );
});

/** What it holds, which scrolls under its header when it's taller than the window. */
export const ModalBody: ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(function ModalBody({ className, ...props }, ref) {
  const modal = useModal("ModalBody");
  useImperativeHandle(ref, () => modal.body.current!);
  return (
    <div className="mk-glass-scroll mk-glass-modal-scroll">
      <div ref={modal.body} className={cx("mk-glass mk-glass-modal-body", className)} {...props} />
      <ScrollEdges view={modal.body} bar={modal.bar} />
    </div>
  );
});

/** The buttons along its bottom edge, the one to press last. */
export const ModalFooter: ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(function ModalFooter({ className, ...props }, ref) {
  return <div ref={ref} className={cx("mk-glass mk-glass-modal-footer", className)} {...props} />;
});

interface ModalParts {
  Header: typeof ModalHeader;
  Title: typeof ModalTitle;
  Action: typeof ModalAction;
  Close: typeof ModalClose;
  Body: typeof ModalBody;
  Footer: typeof ModalFooter;
}

const part = (node: ReactNode, type: unknown): node is ReactElement<{ children?: ReactNode }> => isValidElement(node) && node.type === type;

/**
 * A panel of glass in the middle of the window for whatever a page needs to
 * ask for at length, as a form: it holds the page until it's closed, and
 * what it holds scrolls when it's taller than the window.
 */
export const Modal: ForwardRefExoticComponent<ModalProps & RefAttributes<HTMLDialogElement>> & ModalParts = /* @__PURE__ */ Object.assign(
  forwardRef<HTMLDialogElement, ModalProps>(function Modal(
  {
    open: controlled,
    defaultOpen = false,
    onOpenChange,
    title,
    closeButton = true,
    closeLabel = MESSAGES.close,
    action,
    footer,
    dismissible = true,
    size,
    children,
    className,
    ...props
  },
  forwardedRef,
) {
  const ref = useRef<HTMLDialogElement>(null);
  const from = useRef<HTMLSpanElement>(null);
  const hydrated = useHydrated();
  const bodyRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(forwardedRef, () => ref.current!);
  const id = useId();
  const [own, setOwn] = useState(defaultOpen);
  const open = controlled ?? own;
  // In the page from when it opens until it has shrunk away.
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);
  const [ahead, drawn] = useAhead(from, shown, "modal", className);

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

  // Its parts, where they're given as such: a header for the bar its props would make, a footer for `footer`, and a
  // body for everything else it holds.
  const held = Children.toArray(children);
  const header =
    held.find((node) => part(node, ModalHeader)) ??
    (title != null || closeButton || action != null ? (
      <ModalHeader>
        {title != null && <ModalTitle>{title}</ModalTitle>}
        {closeButton && <ModalClose aria-label={closeLabel} data-side={action != null ? "near" : "far"} />}
        {action != null && <ModalAction>{action}</ModalAction>}
      </ModalHeader>
    ) : null);
  const foot = held.find((node) => part(node, ModalFooter)) ?? (footer != null ? <ModalFooter>{footer}</ModalFooter> : null);
  const body = held.find((node) => part(node, ModalBody)) ?? (
    <ModalBody>{held.filter((node) => !part(node, ModalHeader) && !part(node, ModalFooter))}</ModalBody>
  );
  const named = part(header, ModalHeader) && Children.toArray(header.props.children).some((node) => part(node, ModalTitle));
  const within: Within = {
    title: `${id}-title`,
    body: bodyRef,
    bar: header != null,
    close: () => latest.current.open && latest.current.ask(false),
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
            aria-labelledby={!named || props["aria-label"] != null ? undefined : within.title}
            className={cx("mk-glass mk-glass-dialog mk-glass-modal", className)}
            data-size={size}
            {...props}
          >
            {ahead && (
              <Card key="ahead" dialog={ref} latest={latest} ahead open={false} className="mk-glass-modal-card">
                <span className="mk-glass-ahead-thumb" aria-hidden="true" />
              </Card>
            )}
            {shown && (
              <Card key="shown" dialog={ref} latest={latest} ahead={false} open={open} className="mk-glass-modal-card">
                <ModalContext.Provider value={within}>
                  {/* The bar comes last though it's drawn first, as a sheet's: focus goes to what the modal holds. */}
                  {body}
                  {foot}
                  {header}
                </ModalContext.Provider>
              </Card>
            )}
          </dialog>,
          document.body,
        )}
    </>
  );
  }),
  { Header: ModalHeader, Title: ModalTitle, Action: ModalAction, Close: ModalClose, Body: ModalBody, Footer: ModalFooter },
);
