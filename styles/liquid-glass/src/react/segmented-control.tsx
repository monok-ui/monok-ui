"use client";

import { forwardRef, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { Segments } from "./internal/segments.js";

export interface SegmentedControlItem {
  /** What the item is known by. */
  value: string;
  /** The text shown. */
  label: ReactNode;
}

export interface SegmentedControlProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** What it lists: the segments to choose from. */
  items: SegmentedControlItem[];
  /** The selected segment's `value`, or `null` for none. */
  value?: string | null;
  /** The value it starts with, when uncontrolled. */
  defaultValue?: string | null;
  /** Called with the new value. */
  onValueChange?: (value: string) => void;
  /** Its height: `sm` 28, `md` 32 or `lg` 40 px. With none, its own, or the `size` of the Modal it's in. */
  size?: "sm" | "md" | "lg";
}

/**
 * A choice between a few options, as iOS 26's segmented control: a thumb on a
 * track that, held or dragged, lifts into a lens over the labels.
 */
export const SegmentedControl: ForwardRefExoticComponent<SegmentedControlProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  SegmentedControlProps
>(function SegmentedControl({ size, ...props }, ref) {
  return <Segments ref={ref} kind="segmented" data-size={size} {...props} />;
});
