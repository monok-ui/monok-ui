/**
 * What a call of a tool is doing.
 * `preparing`: the model still writes the input. `approval`: waits for the reader to allow it.
 */
export type ToolCallStatus = 'preparing' | 'approval' | 'running' | 'done' | 'error' | 'denied';

/** Work goes on without the reader. */
export const isToolCallBusy = (status: ToolCallStatus): boolean => status === 'preparing' || status === 'running';

/** What the reader has to see without opening it: a question, or what went wrong. */
export const needsAttention = (status: ToolCallStatus): boolean => status === 'approval' || status === 'error';

/** Input or output of a tool as text. Never throws, whatever a tool returns. */
export function formatToolValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value === undefined) return '';
  const above: unknown[] = [];
  try {
    const text = JSON.stringify(
      value,
      function (this: unknown, _key, item: unknown) {
        if (typeof item === 'bigint') return String(item);
        if (typeof item !== 'object' || item === null) return item;
        while (above.length > 0 && above.at(-1) !== this) above.pop();
        if (above.includes(item)) return '[Circular]';
        above.push(item);
        return item;
      },
      2
    );
    return text ?? String(value);
  } catch {
    return String(value);
  }
}
