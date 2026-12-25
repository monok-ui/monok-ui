'use client';

import React, { useEffect, useId, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import {
  createAccordionMachine,
  createCheckboxMachine,
  createInputMachine,
  type AccordionItemSpec,
  type AccordionProps as CoreAccordionProps,
  type CheckboxProps as CoreCheckboxProps,
  type InputProps as CoreInputProps,
} from '@monok-ui/core';
import {
  connectAccordion,
  connectCheckbox,
  connectInput,
  toReactProps,
} from '@monok-ui/dom';
import type { SolidBadgeTone } from '@monok-ui/design-sculpted-solid/rn';
import { useMachine } from './use-machine.js';

export interface BoxProps {
  as?: 'div' | 'section' | 'article' | 'main' | 'aside' | 'header' | 'footer';
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function Box({ as: Tag = 'div', className, style, children }: BoxProps) {
  return (
    <Tag data-scope="box" data-part="root" className={className} style={style}>
      {children}
    </Tag>
  );
}

export interface StackProps {
  direction?: 'column' | 'row';
  gap?: number | string;
  align?: CSSProperties['alignItems'];
  justify?: CSSProperties['justifyContent'];
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function Stack({
  direction = 'column',
  gap,
  align,
  justify,
  className,
  style,
  children,
}: StackProps) {
  const mergedStyle: CSSProperties = {
    ...(gap !== undefined ? { gap } : undefined),
    ...(align !== undefined ? { alignItems: align } : undefined),
    ...(justify !== undefined ? { justifyContent: justify } : undefined),
    ...style,
  };
  return (
    <div
      data-scope="stack"
      data-part="root"
      data-direction={direction}
      className={className}
      style={mergedStyle}
    >
      {children}
    </div>
  );
}

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function Divider({ orientation = 'horizontal', className }: DividerProps) {
  return (
    <hr
      role="separator"
      aria-orientation={orientation}
      data-scope="divider"
      data-part="root"
      data-orientation={orientation}
      className={className}
    />
  );
}

export interface CardProps {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  elevation?: 'default' | 'flat' | 'floating';
  className?: string;
  children?: ReactNode;
}

export function Card({
  title,
  description,
  action,
  elevation = 'default',
  className,
  children,
}: CardProps) {
  return (
    <section
      data-scope="card"
      data-part="root"
      data-elevation={elevation}
      className={className}
    >
      {title || description || action ? (
        <div data-scope="card" data-part="header">
          <div>
            {title ? (
              <h3 data-scope="card" data-part="title">
                {title}
              </h3>
            ) : null}
            {description ? (
              <p data-scope="card" data-part="description">
                {description}
              </p>
            ) : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function ListGroup({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div data-scope="list-group" data-part="root" className={className}>
      {children}
    </div>
  );
}

export function ListRow({
  leading,
  trailing,
  className,
  children,
}: {
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div data-scope="list-group" data-part="row" className={className}>
      {leading}
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
      {trailing}
    </div>
  );
}

export interface TextProps {
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'label';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'primary' | 'secondary' | 'muted';
  className?: string;
  children?: ReactNode;
}

export function Text({
  as: Tag = 'p',
  size = 'md',
  tone = 'primary',
  className,
  children,
}: TextProps) {
  return (
    <Tag
      data-scope="text"
      data-part="root"
      data-size={size}
      data-tone={tone}
      className={className}
    >
      {children}
    </Tag>
  );
}

export interface BadgeProps {
  tone?: SolidBadgeTone;
  className?: string;
  children?: ReactNode;
}

export function Badge({ tone = 'neutral', className, children }: BadgeProps) {
  return (
    <span data-scope="badge" data-part="root" data-tone={tone} className={className}>
      {children}
    </span>
  );
}

export interface CheckboxProps extends CoreCheckboxProps {
  label?: ReactNode;
  className?: string;
}

export function Checkbox({ label, className, ...coreProps }: CheckboxProps) {
  const labelId = useId();
  const [snapshot, send] = useMachine(createCheckboxMachine, coreProps);
  const parts = connectCheckbox(snapshot, send, {
    labelId: label ? labelId : undefined,
    name: coreProps.name,
    value: coreProps.value,
  });

  const glyph = snapshot.indeterminate ? '−' : snapshot.checked ? '✓' : '';

  return (
    <div {...toReactProps(parts.root)} className={className}>
      <button {...toReactProps(parts.control)}>
        <span {...toReactProps(parts.indicator)}>{glyph}</span>
      </button>
      {parts.hiddenInput ? (
        <input {...toReactProps(parts.hiddenInput)} readOnly hidden />
      ) : null}
      {label ? <span {...toReactProps(parts.label)}>{label}</span> : null}
    </div>
  );
}

export interface InputProps extends CoreInputProps {
  id?: string;
  label?: ReactNode;
  description?: ReactNode;
  placeholder?: string;
  name?: string;
  type?: string;
  className?: string;
  clearLabel?: ReactNode;
}

export function Input({
  id,
  label,
  description,
  placeholder,
  name,
  type = 'text',
  className,
  clearLabel = '清除',
  ...coreProps
}: InputProps) {
  const generatedId = useId();
  const labelId = useId();
  const descId = useId();
  const controlId = id ?? generatedId;

  const [snapshot, send] = useMachine(createInputMachine, coreProps);
  const parts = connectInput(snapshot, send, {
    id: controlId,
    labelId: label ? labelId : undefined,
    descriptionId: description ? descId : undefined,
    name,
    type,
    placeholder,
  });

  const inputProps = toReactProps(parts.input);
  delete inputProps.onInput;

  return (
    <div {...toReactProps(parts.root)} className={className}>
      {label ? <label {...toReactProps(parts.label)}>{label}</label> : null}
      <div {...toReactProps(parts.field)}>
        <input
          {...inputProps}
          onChange={(event) => send({ type: 'CHANGE', value: event.target.value })}
        />
        {snapshot.showClear ? (
          <button {...toReactProps(parts.clearTrigger)}>{clearLabel}</button>
        ) : null}
      </div>
      {description ? <span {...toReactProps(parts.description)}>{description}</span> : null}
    </div>
  );
}

export interface AccordionOption extends AccordionItemSpec {
  title: ReactNode;
  content: ReactNode;
}

export interface AccordionProps extends Omit<CoreAccordionProps, 'items'> {
  items: AccordionOption[];
  className?: string;
}

export function Accordion({ items, className, ...coreProps }: AccordionProps) {
  const baseId = useId();
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const keyboardNavRef = useRef(false);
  const itemSpecs = useMemo(
    () => items.map(({ value, disabled }) => ({ value, disabled })),
    [items]
  );
  const [snapshot, send] = useMachine(createAccordionMachine, {
    ...coreProps,
    items: itemSpecs,
  });
  const parts = connectAccordion(snapshot, send, baseId);

  useEffect(() => {
    if (!keyboardNavRef.current || !snapshot.focusedValue) return;
    keyboardNavRef.current = false;
    triggerRefs.current.get(snapshot.focusedValue)?.focus();
  }, [snapshot.focusedValue]);

  return (
    <div {...toReactProps(parts.root)} className={className}>
      {items.map((item) => {
        const triggerProps = toReactProps(
          parts.getTriggerProps({ value: item.value, disabled: item.disabled })
        );
        const origKeyDown = triggerProps.onKeyDown as
          | ((event: React.KeyboardEvent<HTMLButtonElement>) => void)
          | undefined;
        const origClick = triggerProps.onClick as
          | ((event: React.MouseEvent<HTMLButtonElement>) => void)
          | undefined;

        return (
          <div key={item.value} {...toReactProps(parts.getItemProps(item.value, item.disabled))}>
            <button
              {...triggerProps}
              ref={(el) => {
                if (el) triggerRefs.current.set(item.value, el);
                else triggerRefs.current.delete(item.value);
              }}
              onClick={(event) => {
                keyboardNavRef.current = false;
                origClick?.(event);
              }}
              onKeyDown={(event) => {
                if (
                  event.key === 'ArrowUp' ||
                  event.key === 'ArrowDown' ||
                  event.key === 'Home' ||
                  event.key === 'End'
                ) {
                  keyboardNavRef.current = true;
                }
                origKeyDown?.(event);
              }}
            >
              <span>{item.title}</span>
              <span data-part="chevron" aria-hidden="true">
                ⌄
              </span>
            </button>
            <div {...toReactProps(parts.getContentProps(item.value))}>{item.content}</div>
          </div>
        );
      })}
    </div>
  );
}
