'use client';

import * as React from 'react';
import { connectList, connectListItem, toReactProps } from '@monok-ui/dom';
import { ChevronRightIcon } from './internal/icons.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';

export interface ListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Small text above the rows. Also names the list. */
  header?: React.ReactNode;
  /** Small text below the rows. */
  footer?: React.ReactNode;
  /** Puts the rows on a card with round corners. Otherwise they reach both edges. */
  inset?: boolean;
}

export const List = React.forwardRef<HTMLDivElement, ListProps>(function List(
  { header, footer, inset = true, children, 'aria-label': label, ...rest },
  ref
) {
  const id = React.useId();
  const parts = connectList({ id, hasHeader: isShown(header), label, inset });
  return (
    <div {...mergePartProps(toReactProps(parts.root), rest)} ref={ref}>
      {isShown(header) ? <div {...toReactProps(parts.header)}>{header}</div> : null}
      <ul {...toReactProps(parts.rows)}>{children}</ul>
      {isShown(footer) ? <div {...toReactProps(parts.footer)}>{footer}</div> : null}
    </div>
  );
});

export interface ListItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'title' | 'value'> {
  /** Main text of the row. */
  title: React.ReactNode;
  /** Smaller text under the title. */
  description?: React.ReactNode;
  /** Icon or picture at the start. */
  icon?: React.ReactNode;
  /** Text at the end, such as the current choice. */
  value?: React.ReactNode;
  /** A control at the end, such as a switch. */
  action?: React.ReactNode;
  /** Address the row leads to. */
  href?: string;
  /** Called when the row is pressed. */
  onPress?: () => void;
  /** Shows an arrow at the end. On by default for a row with `href`. */
  chevron?: boolean;
  /** Marks the current row. */
  selected?: boolean;
  /** Colors the title as a warning. */
  destructive?: boolean;
  /** Shows the row, but it cannot be pressed. */
  disabled?: boolean;
}

export const ListItem = React.forwardRef<HTMLLIElement, ListItemProps>(function ListItem(
  { title, description, icon, value, action, href, onPress, chevron = href !== undefined, selected, destructive, disabled, children, ...rest },
  ref
) {
  const parts = connectListItem({ href, pressable: Boolean(onPress), disabled, selected, destructive }, onPress);
  const Row = parts.tag as 'div';
  return (
    <li {...mergePartProps(toReactProps(parts.item), rest)} ref={ref}>
      <Row {...toReactProps(parts.row)}>
        {isShown(icon) ? <span {...toReactProps(parts.icon)}>{icon}</span> : null}
        <span {...toReactProps(parts.text)}>
          <span {...toReactProps(parts.title)}>{title}</span>
          {isShown(description) ? <span {...toReactProps(parts.description)}>{description}</span> : null}
        </span>
        {isShown(value) ? <span {...toReactProps(parts.value)}>{value}</span> : null}
        {chevron ? (
          <span {...toReactProps(parts.chevron)}>
            <ChevronRightIcon />
          </span>
        ) : null}
      </Row>
      {/* Beside the row, because a control cannot be inside a button. */}
      {isShown(action) ? <span data-scope="list" data-part="action">{action}</span> : null}
      {children}
    </li>
  );
});
