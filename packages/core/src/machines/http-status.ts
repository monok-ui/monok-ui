/**
 * Zero-DOM ES2022 RFC 9110 Section 15 HTTP status code classifier and retry policy helper.
 */

export type HttpStatusClass = '1xx' | '2xx' | '3xx' | '4xx' | '5xx';

export interface HttpStatusInfo {
  readonly code: number;
  readonly statusClass: HttpStatusClass;
  readonly isInformational: boolean;
  readonly isSuccess: boolean;
  readonly isRedirect: boolean;
  readonly isClientError: boolean;
  readonly isServerError: boolean;
  readonly isRetryable: boolean;
}

const RETRYABLE_CODES = new Set([408, 425, 429, 500, 502, 503, 504]);

export function classifyHttpStatus(code: number): HttpStatusInfo | null {
  if (!Number.isInteger(code) || code < 100 || code > 599) return null;
  const bucket = Math.floor(code / 100);
  const statusClass = `${bucket}xx` as HttpStatusClass;
  return {
    code,
    statusClass,
    isInformational: bucket === 1,
    isSuccess: bucket === 2,
    isRedirect: bucket === 3,
    isClientError: bucket === 4,
    isServerError: bucket === 5,
    isRetryable: RETRYABLE_CODES.has(code),
  };
}

export function isRetryableHttpStatus(code: number): boolean {
  return classifyHttpStatus(code)?.isRetryable === true;
}
