'use client';

import * as React from 'react';
import { bindNavigationBar, connectBackButton, connectNavigationBar, type HeadingLevel } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { ChevronLeftIcon } from './icons.js';
import { isShown, mergePartProps, useMergedRef } from '@monok-ui/adapters/react';

export interface NavigationBarProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title' | 'children'> {
  /** Name of the page. */
  title: React.ReactNode;
  /** Small line under the title. */
  subtitle?: React.ReactNode;
  /** Shows the title large below the bar. It moves into the bar when the page scrolls. */
  largeTitle?: boolean;
  /** Heading level of the title. */
  headingLevel?: HeadingLevel;
  /** Buttons at the start, such as `BackButton`. They share one piece of glass. */
  leading?: React.ReactNode;
  /** Buttons at the end. They share one piece of glass. */
  trailing?: React.ReactNode;
  /** A row under the bar, such as a search field or tabs. */
  below?: React.ReactNode;
}

export const NavigationBar = React.forwardRef<HTMLElement, NavigationBarProps>(function NavigationBar(
  { title, subtitle, largeTitle = false, headingLevel = 1, leading, trailing, below, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const barRef = React.useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(ref, barRef);
  const parts = connectNavigationBar({ largeTitle });
  const Heading = `h${headingLevel}` as 'h1';
  const Title = largeTitle ? 'span' : Heading;

  React.useEffect(() => bindNavigationBar(barRef.current!), [largeTitle]);

  const group = (content: React.ReactNode) =>
    isShown(content) ? <div {...toPartProps(parts.group)}>{content}</div> : null;
  return (
    <header {...mergePartProps(toPartProps(parts.root, __mkTheme), rest)} ref={mergedRef}>
      <div {...toPartProps(parts.edge)} />
      <div {...toPartProps(parts.row)}>
        <div {...toPartProps(parts.leading)}>{group(leading)}</div>
        <div {...toPartProps(parts.heading)}>
          <Title {...toPartProps(parts.title)}>{title}</Title>
          {isShown(subtitle) ? <span {...toPartProps(parts.subtitle)}>{subtitle}</span> : null}
        </div>
        <div {...toPartProps(parts.trailing)}>{group(trailing)}</div>
      </div>
      {largeTitle ? <Heading {...toPartProps(parts.large)}>{title}</Heading> : null}
      {isShown(below) ? <div {...toPartProps(parts.below)}>{below}</div> : null}
    </header>
  );
});

export interface BackButtonProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  /** Name of the page before this one. */
  label?: string;
  /** Shows only the arrow. */
  iconOnly?: boolean;
  /** Address of the page before this one. The button is then a link. */
  href?: string;
}

export const BackButton = React.forwardRef<HTMLElement, BackButtonProps>(function BackButton(
  { label, iconOnly = label === undefined, href, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const text = label ?? messages.back;
  const Tag = (href === undefined ? 'button' : 'a') as 'button';
  return (
    <Tag {...mergePartProps(toPartProps(connectBackButton({ label: text, href, iconOnly })), rest)} ref={ref as React.Ref<HTMLButtonElement>}>
      <ChevronLeftIcon />
      {iconOnly ? null : <span>{text}</span>}
    </Tag>
  );
});
