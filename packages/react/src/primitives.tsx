'use client';

import React, { type CSSProperties, type ReactNode } from 'react';

export * from './checkbox.js';
export * from './input.js';
export * from './radio-group.js';
export * from './date-picker.js';
export * from './badge.js';
export * from './card.js';
export * from './accordion.js';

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
