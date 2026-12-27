'use client';

import * as React from 'react';
import { bindTabBarMinimize, connectTabBar, toReactProps } from '@monok-ui/dom';
import { isShown, mergePartProps, useMergedRef } from './internal/props.js';

export interface TabBarItem {
  /** Identifies the tab. */
  value: string;
  /** Text under the icon. */
  label: string;
  /** Icon of the tab. */
  icon?: React.ReactNode;
  /** Address of the page. The tab is then a link. */
  href?: string;
  /** Small text on the icon, such as a count. */
  badge?: string | number;
  /** Shows the tab, but it cannot be chosen. */
  disabled?: boolean;
}

export interface TabBarProps extends Omit<React.HTMLAttributes<HTMLElement>, 'defaultValue' | 'children' | 'onChange'> {
  /** Tabs in order. Three to five fit well. */
  items: readonly TabBarItem[];
  /** Controlled chosen tab. */
  value?: string;
  /** Initially chosen tab. */
  defaultValue?: string;
  /** Called with the chosen tab. */
  onValueChange?: (value: string) => void;
  /** Called when the chosen tab is pressed again, usually to scroll up. */
  onReselect?: (value: string) => void;
  /** A button of its own beside the bar, such as search. */
  action?: React.ReactNode;
  /** Fixes the bar to the bottom of the screen. */
  fixed?: boolean;
  /** Makes the bar small while the page scrolls down. */
  minimizeOnScroll?: boolean;
}

export const TabBar = React.forwardRef<HTMLElement, TabBarProps>(function TabBar(
  { items, value, defaultValue, onValueChange, onReselect, action, fixed = false, minimizeOnScroll = false, 'aria-label': label, ...rest },
  ref
) {
  const barRef = React.useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(ref, barRef);
  const [own, setOwn] = React.useState(defaultValue ?? items.find((item) => !item.disabled)?.value);
  const parts = connectTabBar({
    value: value ?? own,
    label,
    onReselect,
    onSelect: (next) => {
      setOwn(next);
      onValueChange?.(next);
    },
  });

  React.useEffect(() => (minimizeOnScroll ? bindTabBarMinimize(barRef.current!) : undefined), [minimizeOnScroll]);

  return (
    <nav {...mergePartProps(toReactProps(parts.root), rest)} data-fixed={fixed ? '' : undefined} ref={mergedRef}>
      <div {...toReactProps(parts.bar)}>
        {items.map((item) => {
          const Tab = item.href === undefined ? 'button' : 'a';
          return (
            <Tab key={item.value} {...toReactProps(parts.getTab(item))}>
              {isShown(item.icon) ? <span {...toReactProps(parts.icon)}>{item.icon}</span> : null}
              <span {...toReactProps(parts.label)}>{item.label}</span>
              {item.badge === undefined ? null : <span {...toReactProps(parts.badge)}>{item.badge}</span>}
            </Tab>
          );
        })}
      </div>
      {isShown(action) ? <div {...toReactProps(parts.action)}>{action}</div> : null}
    </nav>
  );
});
