'use client';

import * as React from 'react';
import { createPaginationMachine } from '@monok-ui/core';
import { connectPagination, toReactProps } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { ChevronLeftIcon, ChevronRightIcon } from './internal/icons.js';
import { mergePartProps } from './internal/props.js';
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
  /** Optional URL builder that renders page numbers as real links. */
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

  return (
    <nav
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={ref}
    >
      <ul {...toReactProps(parts.list)}>
        <li {...toReactProps(parts.item)}>
          <button {...toReactProps(parts.previous)}>
            <ChevronLeftIcon />
          </button>
        </li>
        {snapshot.tokens.map((token, index) => (
          <li key={token === 'ellipsis' ? `ellipsis-${index}` : token} {...toReactProps(parts.item)}>
            {token === 'ellipsis' ? (
              <span {...toReactProps(parts.ellipsis)}>…</span>
            ) : getHref ? (
              <a {...toReactProps(parts.getPage(token))}>{parts.formatPage(token)}</a>
            ) : (
              <button {...toReactProps(parts.getPage(token))}>{parts.formatPage(token)}</button>
            )}
          </li>
        ))}
        <li {...toReactProps(parts.item)}>
          <button {...toReactProps(parts.next)}>
            <ChevronRightIcon />
          </button>
        </li>
      </ul>
    </nav>
  );
});