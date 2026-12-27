/**
 * Browser markup and accessibility contracts for navigation components (Accordion, Breadcrumb,
 * Pagination, Stepper), written once for every web framework. Pure and SSR-safe: no `window`,
 * no `document`, and no random ids.
 */
import {
  computeBreadcrumbItems,
  type AccordionEvent,
  type AccordionSnapshot,
  type BreadcrumbEntry,
  type PaginationEvent,
  type PaginationSnapshot,
} from '@monok-ui/core';
import type { HeadingLevel } from './display.js';
import { isImeComposing, type DomPartProps } from './normalize.js';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);

const numberFormatters = new Map<string, Intl.NumberFormat>();

/** Formats a number according to the active BCP-47 locale. */
export function formatNumber(value: number, locale: string): string {
  let formatter = numberFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale);
    numberFormatters.set(locale, formatter);
  }
  return formatter.format(value);
}

/* Accordion */

export interface AccordionItemRef {
  value: string;
  disabled?: boolean;
}

export interface AccordionView {
  items: readonly AccordionItemRef[];
  headingLevel?: HeadingLevel;
}

export interface AccordionControlParts {
  root: DomPartProps;
  getItem: (item: AccordionItemRef, index: number) => DomPartProps;
  getHeading: (item: AccordionItemRef, index: number) => DomPartProps;
  getTrigger: (item: AccordionItemRef, index: number) => DomPartProps;
  getTitle: () => DomPartProps;
  getIndicator: (item: AccordionItemRef) => DomPartProps;
  getContent: (item: AccordionItemRef, index: number) => DomPartProps;
}

const ACCORDION_DIRECTIONS: Record<string, 'next' | 'prev' | 'first' | 'last'> = {
  ArrowDown: 'next',
  ArrowUp: 'prev',
  Home: 'first',
  End: 'last',
};

export function createAccordionControl(config: {
  id: string;
  send: (event: AccordionEvent) => void;
  getSnapshot: () => AccordionSnapshot;
}) {
  const { id, send, getSnapshot } = config;
  return {
    connect(snapshot: AccordionSnapshot, view: AccordionView): AccordionControlParts {
      const indexByValue = new Map<string, number>();
      view.items.forEach((item, index) => indexByValue.set(item.value, index));

      const triggerId = (index: number) => `${id}-trigger-${index}`;
      const panelId = (index: number) => `${id}-panel-${index}`;

      return {
        root: part('accordion', 'root'),
        getItem(item) {
          const open = snapshot.value.includes(item.value);
          return part('accordion', 'item', {
            'data-state': open ? 'open' : 'closed',
            'data-value': item.value,
            'data-disabled': flag(item.disabled),
          });
        },
        getHeading() {
          return part('accordion', 'heading');
        },
        getTrigger(item, index) {
          const open = snapshot.value.includes(item.value);
          const disabled = Boolean(item.disabled);
          return {
            attrs: {
              id: triggerId(index),
              type: 'button',
              'aria-expanded': open ? 'true' : 'false',
              'aria-controls': panelId(index),
              disabled,
              'data-scope': 'accordion',
              'data-part': 'trigger',
              'data-state': open ? 'open' : 'closed',
              'data-value': item.value,
              'data-disabled': flag(disabled),
            },
            events: {
              click: () => {
                if (!disabled) send({ type: 'TOGGLE', value: item.value });
              },
              focus: () => {
                if (!disabled) send({ type: 'FOCUS', value: item.value });
              },
              blur: () => send({ type: 'BLUR' }),
              keydown: (event: KeyboardEvent) => {
                if (isImeComposing(event) || event.ctrlKey || event.metaKey || event.altKey) return;
                const direction = ACCORDION_DIRECTIONS[event.key];
                if (!direction) return;
                event.preventDefault();
                send({ type: 'FOCUS', value: item.value });
                send({ type: 'NAVIGATE', direction });
                const { focusedValue } = getSnapshot();
                const targetIndex = focusedValue !== null ? indexByValue.get(focusedValue) : undefined;
                if (targetIndex === undefined) return;
                (event.currentTarget as HTMLElement).ownerDocument.getElementById(triggerId(targetIndex))?.focus();
              },
            },
          };
        },
        getTitle() {
          return part('accordion', 'title');
        },
        getIndicator(item) {
          const open = snapshot.value.includes(item.value);
          return part('accordion', 'indicator', {
            'aria-hidden': 'true',
            'data-state': open ? 'open' : 'closed',
          });
        },
        getContent(item, index) {
          const open = snapshot.value.includes(item.value);
          return part('accordion', 'content', {
            id: panelId(index),
            role: 'region',
            'aria-labelledby': triggerId(index),
            hidden: !open,
            'data-state': open ? 'open' : 'closed',
            'data-value': item.value,
          });
        },
      };
    },
  };
}

/* Breadcrumb */

export interface BreadcrumbItemRef {
  label: string;
  href?: string;
  onClick?: (event: MouseEvent) => void;
}

export interface BreadcrumbView {
  items: readonly BreadcrumbItemRef[];
  maxItems?: number;
  expanded: boolean;
  label: string;
  locale: string;
  showMoreLabel: (countText: string) => string;
  onExpand: (firstRevealedIndex: number) => void;
}

export interface BreadcrumbEntryInfo {
  kind: 'item' | 'ellipsis';
  entry: BreadcrumbEntry;
  originalIndex: number;
  hiddenCount: number;
  isCurrent: boolean;
}

export interface BreadcrumbParts {
  root: DomPartProps;
  list: DomPartProps;
  entries: BreadcrumbEntryInfo[];
  getItem: (info: BreadcrumbEntryInfo) => DomPartProps;
  getSeparator: () => DomPartProps;
  getLink: (item: { href?: string; onClick?: (event: MouseEvent) => void }) => DomPartProps;
  getButton: (item: { onClick?: (event: MouseEvent) => void }) => DomPartProps;
  getCurrent: () => DomPartProps;
  getEllipsis: (hiddenCount: number, revealIndex: number) => DomPartProps;
}

export function connectBreadcrumb(view: BreadcrumbView): BreadcrumbParts {
  const specs = view.items.map((item, index) => ({
    id: String(index),
    label: item.label,
    href: item.href,
  }));
  const computed = computeBreadcrumbItems(specs, {
    maxItems: view.expanded ? undefined : view.maxItems,
  });

  const entries: BreadcrumbEntryInfo[] = computed.map((entry, listIndex) => ({
    kind: entry.kind,
    entry,
    originalIndex: entry.kind === 'ellipsis' ? listIndex : Number(entry.id),
    hiddenCount: entry.collapsedItems?.length ?? 0,
    isCurrent: entry.isCurrent,
  }));

  return {
    root: part('breadcrumb', 'root', { 'aria-label': view.label }),
    list: part('breadcrumb', 'list'),
    entries,
    getItem(info) {
      return part('breadcrumb', 'item', {
        'data-current': flag(info.isCurrent),
        'data-ellipsis': flag(info.kind === 'ellipsis'),
      });
    },
    getSeparator() {
      return part('breadcrumb', 'separator', { 'aria-hidden': 'true' });
    },
    getLink(item) {
      return {
        attrs: {
          href: item.href,
          'data-scope': 'breadcrumb',
          'data-part': 'link',
        },
        events: item.onClick ? { click: (event: MouseEvent) => item.onClick?.(event) } : undefined,
      };
    },
    getButton(item) {
      return {
        attrs: {
          type: 'button',
          'data-scope': 'breadcrumb',
          'data-part': 'link',
        },
        events: item.onClick ? { click: (event: MouseEvent) => item.onClick?.(event) } : undefined,
      };
    },
    getCurrent() {
      return part('breadcrumb', 'current', { 'aria-current': 'page' });
    },
    getEllipsis(hiddenCount, revealIndex) {
      const countText = formatNumber(hiddenCount, view.locale);
      return {
        attrs: {
          type: 'button',
          'aria-label': view.showMoreLabel(countText),
          'data-scope': 'breadcrumb',
          'data-part': 'ellipsis',
        },
        events: {
          click: () => view.onExpand(revealIndex),
        },
      };
    },
  };
}

/** Moves focus to the first breadcrumb item revealed after expanding collapsed items. */
export function focusRevealedBreadcrumbItem(nav: HTMLElement | null, targetIndex: number): void {
  if (!nav) return;
  const items = nav.querySelectorAll<HTMLElement>('[data-scope="breadcrumb"][data-part="item"]');
  for (let i = targetIndex; i < items.length; i += 1) {
    const focusable = items[i]?.querySelector<HTMLElement>('a[href], button');
    if (focusable) {
      focusable.focus();
      return;
    }
  }
  const fallback = items[targetIndex];
  if (fallback) {
    fallback.setAttribute('tabindex', '-1');
    fallback.focus();
  }
}

/* Pagination */

export interface PaginationView {
  label: string;
  previousLabel: string;
  nextLabel: string;
  pageLabel: (formattedPage: string) => string;
  locale: string;
  getHref?: (page: number) => string;
}

export interface PaginationParts {
  root: DomPartProps;
  list: DomPartProps;
  item: DomPartProps;
  previous: DomPartProps;
  next: DomPartProps;
  ellipsis: DomPartProps;
  getPage: (page: number) => DomPartProps;
  formatPage: (page: number) => string;
}

export function connectPagination(
  snapshot: PaginationSnapshot,
  send: (event: PaginationEvent) => void,
  view: PaginationView
): PaginationParts {
  const formatPage = (page: number) => formatNumber(page, view.locale);
  /** A link that opens in a new tab or window leaves this page as it is. */
  const follow = (event: PaginationEvent) => (click: MouseEvent) => {
    if (view.getHref && (click.ctrlKey || click.metaKey || click.shiftKey || click.altKey)) return;
    send(event);
  };
  const stepButton = (
    name: 'prev' | 'next',
    label: string,
    enabled: boolean,
    event: PaginationEvent,
    target: number
  ): DomPartProps => ({
    attrs: {
      ...(view.getHref
        ? // Without `href` a link leaves the tab order, so it says itself that it is one.
          enabled
          ? { href: view.getHref(target) }
          : { role: 'link', tabindex: 0 }
        : { type: 'button' }),
      'aria-label': label,
      // Stay focusable when reaching page 1 or the last page so focus is never dropped.
      'aria-disabled': enabled ? undefined : 'true',
      'data-scope': 'pagination',
      'data-part': name,
    },
    events: {
      // Let the machine guard page bounds so rapid clicks never hit a stale render snapshot.
      click: follow(event),
    },
  });

  return {
    root: part('pagination', 'root', { 'aria-label': view.label }),
    list: part('pagination', 'list'),
    item: part('pagination', 'item'),
    previous: stepButton('prev', view.previousLabel, snapshot.canPrev, { type: 'PREV' }, snapshot.page - 1),
    next: stepButton('next', view.nextLabel, snapshot.canNext, { type: 'NEXT' }, snapshot.page + 1),
    ellipsis: part('pagination', 'ellipsis', { 'aria-hidden': 'true' }),
    formatPage,
    getPage(page) {
      const current = snapshot.page === page;
      const href = view.getHref?.(page);
      const formatted = formatPage(page);
      const shared: DomPartProps['attrs'] = {
        'aria-label': view.pageLabel(formatted),
        'aria-current': current ? 'page' : undefined,
        'data-scope': 'pagination',
        'data-part': 'page',
        'data-current': flag(current),
      };
      return {
        attrs: href === undefined ? { ...shared, type: 'button' } : { ...shared, href },
        events: { click: follow({ type: 'SET_PAGE', page }) },
      };
    },
  };
}

/* Stepper */

export type StepperOrientation = 'horizontal' | 'vertical';
export type StepperStatus = 'complete' | 'current' | 'upcoming';

export interface StepperStepRef {
  id: string;
}

export interface StepperView {
  steps: readonly StepperStepRef[];
  current: number;
  orientation?: StepperOrientation;
  label: string;
  locale: string;
  statusLabels: Record<StepperStatus, string>;
  onStepClick?: (index: number) => void;
}

export interface StepperStepParts {
  item: DomPartProps;
  step: DomPartProps;
  indicator: DomPartProps;
  content: DomPartProps;
  label: DomPartProps;
  description: DomPartProps;
  status: DomPartProps;
  connector: DomPartProps;
  statusText: string;
  numberText: string;
  state: StepperStatus;
  interactive: boolean;
  showConnector: boolean;
}

export interface StepperParts {
  root: DomPartProps;
  getStep: (index: number) => StepperStepParts;
}

export function connectStepper(view: StepperView): StepperParts {
  const orientation = view.orientation ?? 'horizontal';
  const total = view.steps.length;

  return {
    root: part('stepper', 'root', {
      'aria-label': view.label,
      'data-orientation': orientation,
    }),
    getStep(index) {
      const state: StepperStatus =
        index < view.current ? 'complete' : index === view.current ? 'current' : 'upcoming';
      const interactive = state === 'complete' && Boolean(view.onStepClick);
      const statusText = view.statusLabels[state];
      return {
        state,
        interactive,
        showConnector: index < total - 1,
        statusText,
        numberText: formatNumber(index + 1, view.locale),
        item: part('stepper', 'item', {
          'aria-current': state === 'current' ? 'step' : undefined,
          'data-state': state,
          'data-orientation': orientation,
        }),
        step: interactive
          ? {
              attrs: {
                type: 'button',
                'data-scope': 'stepper',
                'data-part': 'step',
                'data-state': state,
                'data-interactive': 'true',
              },
              events: {
                click: () => view.onStepClick?.(index),
              },
            }
          : part('stepper', 'step', {
              'data-state': state,
            }),
        indicator: part('stepper', 'indicator', {
          'aria-hidden': 'true',
          'data-state': state,
        }),
        content: part('stepper', 'content'),
        label: part('stepper', 'label'),
        description: part('stepper', 'description'),
        status: part('stepper', 'status'),
        connector: part('stepper', 'connector', {
          'aria-hidden': 'true',
          'data-state': index < view.current ? 'complete' : 'upcoming',
        }),
      };
    },
  };
}
