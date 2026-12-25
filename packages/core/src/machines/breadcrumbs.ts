export interface BreadcrumbItemSpec {
  id: string;
  label: string;
  href?: string;
}

export interface BreadcrumbEntry {
  kind: 'item' | 'ellipsis';
  id: string;
  label: string;
  href?: string;
  isCurrent: boolean;
  /** Hidden items collapsed into an ellipsis entry. */
  collapsedItems?: BreadcrumbItemSpec[];
}

export interface BreadcrumbCollapseOptions {
  maxItems?: number;
  itemsBeforeCollapse?: number;
  itemsAfterCollapse?: number;
  ellipsisLabel?: string;
}

/**
 * Pure zero-DOM breadcrumb computation with deterministic overflow collapsing
 * and WAI-ARIA `aria-current="page"` semantics on the final entry.
 */
export function computeBreadcrumbItems(
  items: readonly BreadcrumbItemSpec[],
  options: BreadcrumbCollapseOptions = {}
): BreadcrumbEntry[] {
  if (items.length === 0) return [];
  const lastIndex = items.length - 1;
  const maxItems = options.maxItems;
  const shouldCollapse =
    maxItems !== undefined && Number.isFinite(maxItems) && maxItems >= 2 && items.length > maxItems;

  if (!shouldCollapse) {
    return items.map((item, idx) => ({
      kind: 'item',
      id: item.id,
      label: item.label,
      href: idx === lastIndex ? undefined : item.href,
      isCurrent: idx === lastIndex,
    }));
  }

  const rawBefore = options.itemsBeforeCollapse;
  const safeBefore =
    rawBefore !== undefined && Number.isFinite(rawBefore) ? Math.floor(rawBefore) : 1;
  const headCount = Math.max(1, Math.min(lastIndex, safeBefore));
  const rawAfter = options.itemsAfterCollapse;
  const defaultAfter = Math.max(1, maxItems - headCount - 1);
  const safeAfter =
    rawAfter !== undefined && Number.isFinite(rawAfter) ? Math.floor(rawAfter) : defaultAfter;
  const tailCount = Math.max(1, Math.min(items.length - headCount - 1, safeAfter));
  const head = items.slice(0, headCount);
  const hidden = items.slice(headCount, items.length - tailCount);
  const tail = items.slice(items.length - tailCount);

  if (hidden.length === 0) {
    return items.map((item, idx) => ({
      kind: 'item',
      id: item.id,
      label: item.label,
      href: idx === lastIndex ? undefined : item.href,
      isCurrent: idx === lastIndex,
    }));
  }

  return [
    ...head.map((item) => ({
      kind: 'item' as const,
      id: item.id,
      label: item.label,
      href: item.href,
      isCurrent: false,
    })),
    {
      kind: 'ellipsis' as const,
      id: '__mk-breadcrumb-ellipsis__',
      label: options.ellipsisLabel ?? '…',
      isCurrent: false,
      collapsedItems: hidden,
    },
    ...tail.map((item, idx) => {
      const isCurrent = idx === tail.length - 1;
      return {
        kind: 'item' as const,
        id: item.id,
        label: item.label,
        href: isCurrent ? undefined : item.href,
        isCurrent,
      };
    }),
  ];
}
