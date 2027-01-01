'use client';

import * as React from 'react';
import { connectEmptyState, type HeadingLevel } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Decorative icon displayed above the title. */
  icon?: React.ReactNode;
  /** Main heading explaining that there is nothing to show. */
  title: React.ReactNode;
  /** Short helper text below the title. */
  description?: React.ReactNode;
  /** Primary action such as a button to create or reset. */
  action?: React.ReactNode;
  /** Heading level used for the title element. */
  headingLevel?: HeadingLevel;
}

export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { icon, title, description, action, headingLevel = 3, className, style, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const parts = connectEmptyState();
  const HeadingTag = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

  return (
    <div
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      {isShown(icon) ? <div {...toPartProps(parts.icon)}>{icon}</div> : null}
      <HeadingTag {...toPartProps(parts.title)}>{title}</HeadingTag>
      {isShown(description) ? <p {...toPartProps(parts.description)}>{description}</p> : null}
      {isShown(action) ? <div {...toPartProps(parts.action)}>{action}</div> : null}
    </div>
  );
});
