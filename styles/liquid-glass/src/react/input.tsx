"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type ForwardRefExoticComponent,
  type InputHTMLAttributes,
  type ReactNode,
  type RefAttributes,
} from "react";
import { CircleX } from "lucide-react";

import { MESSAGES } from "../shared/messages.js";
import { useControllable } from "./internal/controllable.js";
import { cx } from "./internal/cx.js";
import { useRefraction } from "./internal/refraction.js";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size"> {
  /** The text, when controlled. */
  value?: string;
  /** The value it starts with, when uncontrolled. */
  defaultValue?: string;
  /** Called with the new value. */
  onValueChange?: (value: string) => void;
  /** Shown before the text, such as a person or envelope glyph. */
  icon?: ReactNode;
  /** Shown after the text, at the field's far end: the key that brings the caret to it, a unit, a button. */
  trailing?: ReactNode;
  /** Whether it has a button that clears it, once it has text. A search field does unless this is `false`. */
  clearable?: boolean;
  /** What the button that clears it is called. */
  clearLabel?: string;
  /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
}

export const Input: ForwardRefExoticComponent<InputProps & RefAttributes<HTMLInputElement>> = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  InputProps
>(function Input(
  { value: valueProp, defaultValue = "", onValueChange, icon, trailing, clearable, clearLabel = MESSAGES.clear, size, className, style, ...props },
  forwardedRef,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const pressed = useRef(false);
  useImperativeHandle(forwardedRef, () => inputRef.current!);
  useRefraction(rootRef);

  return (
    <div
      ref={rootRef}
      className={cx("mk-glass mk-glass-glass mk-glass-input", className)}
      style={style}
      data-size={size}
      // Reached by the keyboard it shows a ring, as any control does. Pressed, the caret says enough.
      onPointerDownCapture={() => (pressed.current = true)}
      onFocus={(event) => {
        if (event.target === inputRef.current) rootRef.current?.toggleAttribute("data-focus-ring", !pressed.current);
        pressed.current = false;
      }}
      onBlur={(event) => {
        if (event.target === inputRef.current) rootRef.current?.removeAttribute("data-focus-ring");
        pressed.current = false;
      }}
      // A press on the icon or the field's edge is a press on the field. Left to itself the press
      // would take the focus straight back off the input.
      onMouseDown={(event) => {
        const at = event.target as Element;
        if (at === inputRef.current || at.closest("button")) return;
        event.preventDefault();
        inputRef.current?.focus();
      }}
    >
      {icon == null ? null : <span className="mk-glass-input-icon">{icon}</span>}
      <input ref={inputRef} value={value} onChange={(event) => setValue(event.currentTarget.value)} {...props} />
      {trailing == null || trailing === false ? null : <span className="mk-glass-input-trailing">{trailing}</span>}
      {(clearable ?? props.type === "search") && value && !props.disabled ? (
        <button
          type="button"
          className="mk-glass-input-clear"
          aria-label={clearLabel}
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => {
            setValue("");
            inputRef.current?.focus();
          }}
        >
          <CircleX size={15} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
        </button>
      ) : null}
    </div>
  );
});
