'use client';

import * as React from 'react';
import { bindTabBarMinimize, connectTabBar, type TabBarVariant } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { isShown, mergePartProps, useMergedRef } from '@monok-ui/adapters/react';

export interface TabBarItem {
  /** Identifies the tab. */
  value: string;
  /** Text under the icon. */
  label: string;
  /** Icon of the tab. */
  icon?: React.ReactNode;
  /** Icon while the tab is chosen, such as a filled one. */
  activeIcon?: React.ReactNode;
  /** Address of the page. The tab is then a link. */
  href?: string;
  /** A count or a short text on the icon, or `true` for a dot. Numbers above 99 show as "99+". */
  badge?: string | number | boolean;
  /** What screen readers say for the badge, such as "3 unread messages". A dot is silent without it. */
  badgeLabel?: string;
  /** Shows the tab, but it cannot be chosen. */
  disabled?: boolean;
}

export interface TabBarProps extends Omit<React.HTMLAttributes<HTMLElement>, 'defaultValue' | 'children' | 'onChange'> {
  /** Tabs in order. Three to five fit well. */
  items: readonly TabBarItem[];
  /**
   * Shape of the bar. All but `capsule` are as wide as the page unless they are `floating`, and need icons:
   * - `capsule`: a floating capsule with the chosen tab filled
   * - `line`: a line on the edge slides to the chosen tab
   * - `pill`: a pill slides behind the chosen icon
   * - `swap`: the chosen icon turns into its label
   * - `expand`: the chosen tab widens and shows its label
   * - `curve`: the edge dips under the chosen icon, which rises
   * - `notch`: a cutout in the middle holds a button with the `action`
   * - `bump`: the edge swells around a button with the `action`
   */
  variant?: TabBarVariant;
  /** Rounds the bar and keeps it away from the edges. A `capsule` always floats. */
  floating?: boolean;
  /** Controlled chosen tab. With a value that no tab has, none is chosen. */
  value?: string;
  /** Initially chosen tab. */
  defaultValue?: string;
  /** Called with the chosen tab. */
  onValueChange?: (value: string) => void;
  /** Called when the chosen tab is pressed again, usually to scroll up. */
  onReselect?: (value: string) => void;
  /** A button of its own beside the bar, such as search. In `notch` and `bump` it is the icon of the button in the middle. */
  action?: React.ReactNode;
  /** Name of the button in the middle, shown under it. `notch` and `bump` need it. */
  actionLabel?: string;
  /** Called when the button in the middle is pressed. */
  onAction?: () => void;
  /** Fixes the bar to the bottom of the screen. */
  fixed?: boolean;
  /** Makes the bar small while the page scrolls down. A bar as wide as the page slides away instead. */
  minimizeOnScroll?: boolean;
}

export const TabBar = React.forwardRef<HTMLElement, TabBarProps>(function TabBar(
  {
    items,
    variant = 'capsule',
    floating = false,
    value,
    defaultValue,
    onValueChange,
    onReselect,
    action,
    actionLabel,
    onAction,
    fixed = false,
    minimizeOnScroll = false,
    'aria-label': label,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const barRef = React.useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(ref, barRef);
  const [own, setOwn] = React.useState(defaultValue ?? items.find((item) => !item.disabled)?.value);
  const parts = connectTabBar({
    items,
    value: value ?? own,
    label,
    variant,
    floating,
    hasAction: isShown(action),
    onAction,
    onReselect,
    onSelect: (next) => {
      setOwn(next);
      onValueChange?.(next);
    },
  });

  React.useEffect(() => (minimizeOnScroll ? bindTabBarMinimize(barRef.current!) : undefined), [minimizeOnScroll]);

  const merged = mergePartProps(toPartProps(parts.root, __mkTheme), rest);
  const middle =
    parts.middleAt === undefined ? null : (
      <button {...toPartProps(parts.middle)}>
        <span {...toPartProps(parts.disc)}>{action}</span>
        <span {...toPartProps(parts.middleLabel)}>{actionLabel}</span>
      </button>
    );

  return (
    <nav
      {...merged}
      style={parts.place ? ({ ...parts.place, ...rest.style } as React.CSSProperties) : rest.style}
      data-fixed={fixed ? '' : undefined}
      ref={mergedRef}
    >
      <div {...toPartProps(parts.bar)}>
        {parts.ground ? (
          <div {...toPartProps(parts.ground)}>
            <div {...toPartProps(parts.surface)} />
          </div>
        ) : null}
        {parts.mark ? <span {...toPartProps(parts.mark)} /> : null}
        {items.map((item, index) => {
          const Tab = item.href === undefined ? 'button' : 'a';
          const icon = item.value === (value ?? own) && isShown(item.activeIcon) ? item.activeIcon : item.icon;
          const badge = parts.getBadge(item);
          return (
            <React.Fragment key={item.value}>
              {index === parts.middleAt ? middle : null}
              <Tab {...toPartProps(parts.getTab(item))}>
                {isShown(icon) ? <span {...toPartProps(parts.getIcon(item))}>{icon}</span> : null}
                <span {...toPartProps(parts.getLabel(item))}>{item.label}</span>
                {badge ? <span {...toPartProps(badge.part)}>{badge.text}</span> : null}
              </Tab>
            </React.Fragment>
          );
        })}
      </div>
      {isShown(action) && !middle ? <div {...toPartProps(parts.action)}>{action}</div> : null}
    </nav>
  );
});
