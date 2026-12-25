/**
 * SSR-safe GOV.UK-style focus helpers for form submission error recovery.
 */
export function focusFieldById(
  fieldId: string,
  doc: Document | undefined = typeof document !== 'undefined' ? document : undefined
): boolean {
  if (!doc || !fieldId) return false;
  const el = doc.getElementById(fieldId);
  if (!el || typeof el.focus !== 'function') return false;
  el.scrollIntoView?.({ block: 'center' });
  el.focus();
  return true;
}

export function focusFirstInvalidField(
  container: ParentNode | null | undefined = typeof document !== 'undefined' ? document : undefined
): boolean {
  if (!container || typeof container.querySelector !== 'function') return false;
  const el = container.querySelector<HTMLElement>('[aria-invalid="true"]');
  if (!el || typeof el.focus !== 'function') return false;
  el.scrollIntoView?.({ block: 'center' });
  el.focus();
  return true;
}
