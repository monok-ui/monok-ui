'use client';

import * as React from 'react';
import { bindNavigationBar, connectBackButton, connectNavigationBar, toReactProps, type HeadingLevel } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { ChevronLeftIcon } from './internal/icons.js';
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
  const barRef = React.useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(ref, barRef);
  const parts = connectNavigationBar({ largeTitle });
  const Heading = `h${headingLevel}` as 'h1';
  const Title = largeTitle ? 'span' : Heading;

  React.useEffect(() => bindNavigationBar(barRef.current!), [largeTitle]);

  const group = (content: React.ReactNode) =>
    isShown(content) ? <div {...toReactProps(parts.group)}>{content}</div> : null;
  return (
    <header {...mergePartProps(toReactProps(parts.root), rest)} ref={mergedRef}>
      <div {...toReactProps(parts.edge)} />
      <div {...toReactProps(parts.row)}>
        <div {...toReactProps(parts.leading)}>{group(leading)}</div>
        <div {...toReactProps(parts.heading)}>
          <Title {...toReactProps(parts.title)}>{title}</Title>
          {isShown(subtitle) ? <span {...toReactProps(parts.subtitle)}>{subtitle}</span> : null}
        </div>
        <div {...toReactProps(parts.trailing)}>{group(trailing)}</div>
      </div>
      {largeTitle ? <Heading {...toReactProps(parts.large)}>{title}</Heading> : null}
      {isShown(below) ? <div {...toReactProps(parts.below)}>{below}</div> : null}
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
  const { messages } = useMonokI18n();
  const text = label ?? messages.back;
  const Tag = (href === undefined ? 'button' : 'a') as 'button';
  return (
    <Tag {...mergePartProps(toReactProps(connectBackButton({ label: text, href, iconOnly })), rest)} ref={ref as React.Ref<HTMLButtonElement>}>
      <ChevronLeftIcon />
      {iconOnly ? null : <span>{text}</span>}
    </Tag>
  );
});
