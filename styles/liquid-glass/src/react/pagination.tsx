'use client';

import * as React from 'react';
import { createPaginationMachine } from '@monok-ui/core';
import { connectPagination } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { ChevronLeftIcon, ChevronRightIcon } from './icons.js';
import { mergePartProps } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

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
  const __mkTheme = useTheme();
  const { locale, messages, t } = useTheme();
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
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      <ul {...toPartProps(parts.list)}>
        <li {...toPartProps(parts.item)}>
          <Step {...toPartProps(parts.previous)}>
            <ChevronLeftIcon />
          </Step>
        </li>
        {snapshot.tokens.map((token, index) => (
          <li key={token === 'ellipsis' ? `ellipsis-${index}` : token} {...toPartProps(parts.item)}>
            {token === 'ellipsis' ? (
              <span {...toPartProps(parts.ellipsis)}>…</span>
            ) : (
              <Step {...toPartProps(parts.getPage(token))}>{parts.formatPage(token)}</Step>
            )}
          </li>
        ))}
        <li {...toPartProps(parts.item)}>
          <Step {...toPartProps(parts.next)}>
            <ChevronRightIcon />
          </Step>
        </li>
      </ul>
    </nav>
  );
});
