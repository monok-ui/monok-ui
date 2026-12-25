export interface ErrorSummaryItem {
  /** Target input/control DOM ID for jump-to-field focus recovery. */
  fieldId: string;
  /** Human-readable error message. */
  message: string;
  /** Optional field label displayed ahead of the message. */
  label?: string;
}

export function normalizeErrorSummary(items: ErrorSummaryItem[]): ErrorSummaryItem[] {
  return items.filter((item) => item.fieldId.trim().length > 0 && item.message.trim().length > 0);
}
