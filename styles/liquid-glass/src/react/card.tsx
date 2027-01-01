'use client';

import * as React from 'react';
import { connectCard, type CardElevation, type HeadingLevel } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';

export type { CardElevation, HeadingLevel };

export interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Heading text shown at the top of the card. */
  title?: React.ReactNode;
  /** Short supporting text shown under the title. */
  description?: React.ReactNode;
  /** Controls shown at the end of the header row. */
  actions?: React.ReactNode;
  /** Content shown at the bottom of the card below a divider line. */
  footer?: React.ReactNode;
  /** Heading level used for the title element. */
  headingLevel?: HeadingLevel;
  /** Surface depth of the card. */
  elevation?: CardElevation;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    title,
    description,
    actions,
    footer,
    headingLevel = 3,
    elevation = 'default',
    className,
    style,
    children,
    ...rest
  },
  ref
) {
  const __mkTheme = useTheme();
  const parts = connectCard({ elevation });
  const hasTitle = isShown(title);
  const hasDescription = isShown(description);
  const hasActions = isShown(actions);
  const hasHeader = hasTitle || hasDescription || hasActions;
  const HeadingTag = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

  return (
    <div
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      {hasHeader ? (
        <div {...toPartProps(parts.header)}>
          {hasTitle || hasDescription ? (
            <div {...toPartProps(parts.heading)}>
              {hasTitle ? <HeadingTag {...toPartProps(parts.title)}>{title}</HeadingTag> : null}
              {hasDescription ? <p {...toPartProps(parts.description)}>{description}</p> : null}
            </div>
          ) : null}
          {hasActions ? <div {...toPartProps(parts.actions)}>{actions}</div> : null}
        </div>
      ) : null}
      {isShown(children) ? <div {...toPartProps(parts.body)}>{children}</div> : null}
      {isShown(footer) ? <div {...toPartProps(parts.footer)}>{footer}</div> : null}
    </div>
  );
});
