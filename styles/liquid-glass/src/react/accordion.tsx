'use client';

import * as React from 'react';
import { createAccordionMachine } from '@monok-ui/core';
import { createAccordionControl, type HeadingLevel } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { ChevronIcon } from './icons.js';
import { mergePartProps } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

export type { HeadingLevel };

export interface AccordionOption {
  /** Unique identifier for this section. */
  value: string;
  /** Visible heading text shown on the toggle button. */
  title: React.ReactNode;
  /** Content shown inside the section when expanded. */
  content: React.ReactNode;
  /** Prevents the section from being toggled or focused with arrows. */
  disabled?: boolean;
}

export interface AccordionProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'children' | 'onChange'> {
  /** Sections rendered inside the accordion. */
  items: AccordionOption[];
  /** Controlled list of expanded section values. */
  value?: string[];
  /** Initially expanded section values when uncontrolled. */
  defaultValue?: string[];
  /** Called with the updated list of expanded section values. */
  onValueChange?: (value: string[]) => void;
  /** Allows more than one section to stay open at the same time. */
  multiple?: boolean;
  /** Allows the last open section to be closed in single mode. */
  collapsible?: boolean;
  /** Heading level wrapping each section toggle button. */
  headingLevel?: HeadingLevel;
}

export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    id,
    items,
    value,
    defaultValue,
    onValueChange,
    multiple = false,
    collapsible = true,
    headingLevel = 3,
    className,
    style,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const generatedId = React.useId();
  const baseId = id ?? generatedId;
  const itemSpecs = React.useMemo(
    () => items.map(({ value: itemValue, disabled }) => ({ value: itemValue, disabled })),
    [items]
  );
  const [snapshot, send, machine] = useMachine(createAccordionMachine, {
    items: itemSpecs,
    value,
    defaultValue,
    multiple,
    collapsible,
    onValueChange,
  });
  const control = React.useMemo(
    () => createAccordionControl({ id: baseId, send, getSnapshot: () => machine.getSnapshot() }),
    [baseId, send, machine]
  );
  const parts = control.connect(snapshot, { items: itemSpecs, headingLevel });
  const HeadingTag = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

  return (
    <div
      {...mergePartProps(toPartProps(parts.root, __mkTheme), rest)}
      id={id}
      className={className}
      style={style}
      ref={ref}
    >
      {items.map((item, index) => (
        <div key={item.value} {...toPartProps(parts.getItem(item, index))}>
          <HeadingTag {...toPartProps(parts.getHeading(item, index))}>
            <button {...toPartProps(parts.getTrigger(item, index))}>
              <span {...toPartProps(parts.getTitle())}>{item.title}</span>
              <span {...toPartProps(parts.getIndicator(item))}>
                <ChevronIcon />
              </span>
            </button>
          </HeadingTag>
          <div {...toPartProps(parts.getContent(item, index))}>{item.content}</div>
        </div>
      ))}
    </div>
  );
});
