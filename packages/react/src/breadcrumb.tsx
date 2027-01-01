'use client';

import * as React from 'react';
import { connectBreadcrumb, focusRevealedBreadcrumbItem, toReactProps } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { ChevronRightIcon } from './internal/icons.js';
import { mergePartProps, useMergedRef } from '@monok-ui/adapters/react';

const useIsomorphicLayoutEffect =
  typeof document !== 'undefined' ? React.useLayoutEffect : React.useEffect;

export interface BreadcrumbItem {
  /** Text displayed for this step in the path. */
  label: string;
  /** Destination URL for intermediate links. */
  href?: string;
  /** Called when the user activates an intermediate item. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
}

export interface BreadcrumbProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  /** Path entries from root to the current page. */
  items: BreadcrumbItem[];
  /** Maximum number of visible entries before collapsing middle items behind a button. */
  maxItems?: number;
  /** Custom renderer for link items, such as a router link component. */
  renderLink?: (
    item: BreadcrumbItem,
    props: React.AnchorHTMLAttributes<HTMLAnchorElement>
  ) => React.ReactNode;
}

export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { items, maxItems, renderLink, 'aria-label': ariaLabel, className, style, ...rest },
  ref
) {
  const { locale, messages, t } = useMonokI18n();
  const navRef = React.useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(ref, navRef);
  const [expanded, setExpanded] = React.useState(false);
  const pendingFocusIndex = React.useRef<number | null>(null);

  const parts = connectBreadcrumb({
    items: items.map((item) => ({
      label: item.label,
      href: item.href,
      onClick: item.onClick
        ? (event) => item.onClick?.(event as unknown as React.MouseEvent<HTMLElement>)
        : undefined,
    })),
    maxItems,
    expanded,
    locale,
    label: ariaLabel ?? messages.breadcrumbLabel,
    showMoreLabel: (count) => t('showMoreItems', { count }),
    onExpand: (revealIndex) => {
      pendingFocusIndex.current = revealIndex;
      setExpanded(true);
    },
  });

  useIsomorphicLayoutEffect(() => {
    if (!expanded || pendingFocusIndex.current === null) return;
    const target = pendingFocusIndex.current;
    pendingFocusIndex.current = null;
    focusRevealedBreadcrumbItem(navRef.current, target);
  }, [expanded]);

  return (
    <nav
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={mergedRef}
    >
      <ol {...toReactProps(parts.list)}>
        {parts.entries.map((info, listIndex) => {
          const item = info.kind === 'item' ? items[info.originalIndex] : undefined;
          return (
            <li
              key={info.kind === 'ellipsis' ? 'ellipsis' : `${info.originalIndex}-${info.entry.label}`}
              {...toReactProps(parts.getItem(info))}
            >
              {listIndex > 0 ? (
                <span {...toReactProps(parts.getSeparator())}>
                  <ChevronRightIcon />
                </span>
              ) : null}
              {info.kind === 'ellipsis' ? (
                <button {...toReactProps(parts.getEllipsis(info.hiddenCount, listIndex))}>…</button>
              ) : info.isCurrent ? (
                <span {...toReactProps(parts.getCurrent())}>{info.entry.label}</span>
              ) : item?.href !== undefined ? (
                renderLink ? (
                  renderLink(
                    item,
                    toReactProps(
                      parts.getLink({
                        href: item.href,
                        onClick: item.onClick
                          ? (event) =>
                              item.onClick?.(event as unknown as React.MouseEvent<HTMLElement>)
                          : undefined,
                      })
                    ) as React.AnchorHTMLAttributes<HTMLAnchorElement>
                  )
                ) : (
                  <a
                    {...toReactProps(
                      parts.getLink({
                        href: item.href,
                        onClick: item.onClick
                          ? (event) =>
                              item.onClick?.(event as unknown as React.MouseEvent<HTMLElement>)
                          : undefined,
                      })
                    )}
                  >
                    {info.entry.label}
                  </a>
                )
              ) : item?.onClick ? (
                <button
                  {...toReactProps(
                    parts.getButton({
                      onClick: (event) =>
                        item.onClick?.(event as unknown as React.MouseEvent<HTMLElement>),
                    })
                  )}
                >
                  {info.entry.label}
                </button>
              ) : (
                <span data-scope="breadcrumb" data-part="text">
                  {info.entry.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
