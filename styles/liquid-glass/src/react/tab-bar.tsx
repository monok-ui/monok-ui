"use client";

import { forwardRef, type ElementType, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { Segments } from "./internal/segments.js";

export interface TabBarItem {
  /** What the item is known by. */
  value: string;
  /** The text shown. */
  label: ReactNode;
  /** An icon drawn above the label, as in an iOS tab bar. */
  icon?: ReactNode;
  /** Renders the tab as a link. Clicking it navigates; the bar still tracks selection. */
  href?: string;
}

export interface TabBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** What it lists: the tabs. */
  items: TabBarItem[];
  /** The selected tab's `value`, or `null` for none. */
  value?: string | null;
  /** The value it starts with, when uncontrolled. */
  defaultValue?: string | null;
  /** Called with the new value. */
  onValueChange?: (value: string) => void;
  /** The component used for tabs with an `href`, such as Next.js's `Link`. */
  link?: ElementType;
}

/**
 * A row of tabs on glass, as iOS 26's tab bar: the selection springs between
 * them, follows a drag, and lifts into a lens while held. Tabs with an `href`
 * are links, and the bar is then navigation.
 */
export const TabBar: ForwardRefExoticComponent<TabBarProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  TabBarProps
>(function TabBar(props, ref) {
  return <Segments ref={ref} kind="tab-bar" {...props} />;
});
