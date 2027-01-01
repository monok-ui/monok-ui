'use client';

import * as React from 'react';
import { mergePartProps, useMergedRef } from './props.js';

const INTERACTIVE_TAGS = new Set(['button', 'a', 'input', 'summary']);
const REACT_MAJOR = Number.parseInt(React.version, 10);

type AnyElement = React.ReactElement<Record<string, unknown>>;

function readRef(element: AnyElement): React.Ref<HTMLElement> | undefined {
  return REACT_MAJOR >= 19
    ? (element.props.ref as React.Ref<HTMLElement> | undefined)
    : (element as unknown as { ref?: React.Ref<HTMLElement> }).ref;
}

function canCarryTriggerProps(node: React.ReactNode): node is AnyElement {
  if (!React.isValidElement(node) || node.type === React.Fragment) return false;
  return typeof node.type !== 'string' || INTERACTIVE_TAGS.has(node.type);
}

export interface TriggerSlotProps extends React.HTMLAttributes<HTMLElement> {
  element: React.ReactNode;
  /** Optional attributes applied to the fallback `<button>` when `element` is not interactive. */
  fallbackAttrs?: Record<string, unknown>;
}

/**
 * Turns the caller's own button into the trigger instead of wrapping it in a second one.
 * Plain text and non-interactive elements get a real `<button>` around them.
 */
export const TriggerSlot = React.forwardRef<HTMLElement, TriggerSlotProps>(function TriggerSlot(
  { element, fallbackAttrs, ...own },
  ref
) {
  const usable = canCarryTriggerProps(element);
  const mergedRef = useMergedRef(ref, usable ? readRef(element) : undefined);
  if (usable) {
    return React.cloneElement(element, {
      ...mergePartProps(own as Record<string, unknown>, element.props),
      ref: mergedRef,
    });
  }
  return (
    <button type="button" {...fallbackAttrs} {...own} ref={mergedRef}>
      {element}
    </button>
  );
});
