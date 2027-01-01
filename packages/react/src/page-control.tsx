'use client';

import * as React from 'react';
import { createPageControlController, toReactProps } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { mergePartProps, useIsomorphicLayoutEffect, useMergedRef } from '@monok-ui/adapters/react';

export interface PageControlProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Total number of pages represented by the dots. */
  count: number;
  /** Controlled active page index (0-based). */
  page?: number;
  /** Initial active page index when uncontrolled (0-based). */
  defaultPage?: number;
  /** Called with the next 0-based page index when changed. */
  onPageChange?: (page: number) => void;
}

export const PageControl = React.forwardRef<HTMLDivElement, PageControlProps>(function PageControl(
  {
    count,
    page,
    defaultPage = 0,
    onPageChange,
    'aria-label': ariaLabel,
    className,
    style,
    ...rest
  },
  ref
) {
  const { messages, t } = useMonokI18n();
  const [ownPage, setOwnPage] = React.useState(defaultPage);
  const safeCount = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
  const rawPage = page !== undefined ? page : ownPage;
  const activePage = safeCount === 0 ? 0 : Math.min(safeCount - 1, Math.max(0, Math.floor(rawPage)));

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, rootRef);

  const latestChange = React.useRef<(next: number) => void>(() => {});
  latestChange.current = (next) => {
    if (page === undefined) setOwnPage(next);
    onPageChange?.(next);
  };

  const controller = React.useMemo(
    () =>
      createPageControlController({
        onPageChange: (next) => latestChange.current(next),
      }),
    []
  );

  useIsomorphicLayoutEffect(() => {
    controller.setElement(rootRef.current);
  });

  const valueText =
    safeCount > 0 ? t('pageIndicator', { page: activePage + 1, pageCount: safeCount }) : '';
  const parts = controller.connect({
    count: safeCount,
    page: activePage,
    label: ariaLabel ?? messages.paginationLabel,
    valueText,
    onPageChange: (next) => latestChange.current(next),
  });

  return (
    <div
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={mergedRef}
    >
      <div {...toReactProps(parts.track)}>
        {parts.dots.map((info) => (
          <span key={info.index} {...toReactProps(parts.getDot(info))} />
        ))}
      </div>
    </div>
  );
});
