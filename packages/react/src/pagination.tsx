'use client';

import * as React from 'react';
import { createPaginationMachine } from '@monok-ui/core';
import { connectPagination, toReactProps } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { ChevronLeftIcon, ChevronRightIcon } from './internal/icons.js';
import { mergePartProps } from '@monok-ui/adapters/react';
import { useMachine } from './use-machine.js';

export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  /** Controlled active page number (1-indexed). */
  page?: number;
  /** Initial active page when uncontrolled. */
  defaultPage?: number;
  /** Called with the next page number when the user navigates. */
  onPageChange?: (page: number) => void;
  /** Total number of items across all pages. */
  totalItems: number;
  /** Number of items shown per page. */
  pageSize?: number;
  /** Number of neighboring pages shown on each side of the current page. */
  siblingCount?: number;
  /** Returns the URL of a page. All pages, and the arrows, are then real links. */
  getHref?: (page: number) => string;
}

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    page,
    defaultPage,
    onPageChange,
    totalItems,
    pageSize = 10,
    siblingCount = 1,
    getHref,
    'aria-label': ariaLabel,
    className,
    style,
    ...rest
  },
  ref
) {
  const { locale, messages, t } = useMonokI18n();
  const [snapshot, send] = useMachine(createPaginationMachine, {
    page,
    defaultPage,
    totalItems,
    pageSize,
    siblingCount,
    onPageChange,
  });
  const parts = connectPagination(snapshot, send, {
    label: ariaLabel ?? messages.paginationLabel,
    previousLabel: messages.previousPage,
    nextLabel: messages.nextPage,
    pageLabel: (formatted) => t('pageLabel', { page: formatted }),
    locale,
    getHref,
  });

  const Step = getHref ? 'a' : 'button';

  return (
    <nav
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={ref}
    >
      <ul {...toReactProps(parts.list)}>
        <li {...toReactProps(parts.item)}>
          <Step {...toReactProps(parts.previous)}>
            <ChevronLeftIcon />
          </Step>
        </li>
        {snapshot.tokens.map((token, index) => (
          <li key={token === 'ellipsis' ? `ellipsis-${index}` : token} {...toReactProps(parts.item)}>
            {token === 'ellipsis' ? (
              <span {...toReactProps(parts.ellipsis)}>…</span>
            ) : (
              <Step {...toReactProps(parts.getPage(token))}>{parts.formatPage(token)}</Step>
            )}
          </li>
        ))}
        <li {...toReactProps(parts.item)}>
          <Step {...toReactProps(parts.next)}>
            <ChevronRightIcon />
          </Step>
        </li>
      </ul>
    </nav>
  );
});
