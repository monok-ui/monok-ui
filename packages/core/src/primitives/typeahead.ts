/**
 * Finds the next item matching a typeahead query, wrapping around the list.
 * A single character (or the same character repeated) cycles through matches after the current item;
 * a longer query refines the match starting from the current item.
 */
export function findTypeaheadMatch<TItem extends { label: string }>(
  items: readonly TItem[],
  currentIndex: number,
  query: string
): TItem | null {
  const normalized = query.toLowerCase();
  if (!normalized || items.length === 0) return null;
  const first = normalized[0]!;
  const repeated = normalized.split(first).join('') === '';
  const needle = repeated ? first : normalized;
  const start = needle.length === 1 ? currentIndex + 1 : Math.max(currentIndex, 0);
  for (let offset = 0; offset < items.length; offset += 1) {
    const item = items[(start + offset) % items.length]!;
    if (item.label.toLowerCase().startsWith(needle)) return item;
  }
  return null;
}
