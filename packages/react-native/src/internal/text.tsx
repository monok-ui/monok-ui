import React, { Children, type ReactNode } from 'react';
import { getRnPrimitives } from '../runtime.js';

const isText = (node: ReactNode) => typeof node === 'string' || typeof node === 'number';

/** Whether content is words only, also when JSX splits them, as in `Order {size}`. */
export function isPlainText(content: ReactNode): boolean {
  const parts = Children.toArray(content);
  return parts.length > 0 && parts.every(isText);
}

/** React Native crashes on words outside a `Text`. Wraps them, and leaves elements as they are. */
export function asText(content: ReactNode, style: unknown, props?: Record<string, unknown>): ReactNode {
  if (!isPlainText(content)) return content;
  const { Text } = getRnPrimitives();
  return (
    <Text {...props} style={style}>
      {content}
    </Text>
  );
}
