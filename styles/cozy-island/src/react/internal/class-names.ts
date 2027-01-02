type ClassValue = string | false | null | undefined | Record<string, unknown>;

/** Joins class names. An object gives each name whose value is truthy. */
export function classNames(...values: ClassValue[]): string {
  return values
    .flatMap((value) => (value && typeof value === 'object' ? Object.keys(value).filter((name) => value[name]) : value || []))
    .join(' ');
}
