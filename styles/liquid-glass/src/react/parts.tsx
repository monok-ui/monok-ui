'use client';

import * as React from 'react';
import type { DomPartProps, FieldParts, ToggleParts } from '@monok-ui/dom';
import { isShown } from '@monok-ui/adapters/react';
import { CheckIcon } from './icons.js';
import { partClass, toPartProps } from './theme.js';

export function FieldLabel({ parts, label }: { parts: FieldParts; label: React.ReactNode }) {
  return isShown(label) ? <label {...toPartProps(parts.label)}>{label}</label> : null;
}

export function FieldMessages({
  parts,
  error,
  description,
}: {
  parts: FieldParts;
  error: React.ReactNode;
  description: React.ReactNode;
}) {
  return (
    <>
      {isShown(error) ? <span {...toPartProps(parts.error)}>{error}</span> : null}
      {isShown(description) ? <span {...toPartProps(parts.description)}>{description}</span> : null}
    </>
  );
}

export function ToggleText({
  parts,
  label,
  description,
}: {
  parts: ToggleParts;
  label: React.ReactNode;
  description: React.ReactNode;
}) {
  if (!isShown(label) && !isShown(description)) return null;
  return (
    <span {...toPartProps(parts.text)}>
      <FieldLabel parts={parts} label={label} />
      {isShown(description) ? <span {...toPartProps(parts.description)}>{description}</span> : null}
    </span>
  );
}

export function OptionRow({
  part,
  item,
  selected,
}: {
  part: DomPartProps;
  item: { label: string; icon?: React.ReactNode; description?: React.ReactNode };
  selected: boolean;
}) {
  return (
    <div {...toPartProps(part)}>
      {item.icon}
      <span data-scope="field" data-part="text" className={partClass('field', 'text')}>
        <span>{item.label}</span>
        {isShown(item.description) ? (
          <span data-scope="field" data-part="description" className={partClass('field', 'description')}>
            {item.description}
          </span>
        ) : null}
      </span>
      <span data-scope="select" data-part="check" className={partClass('select', 'check')}>
        {selected ? <CheckIcon /> : null}
      </span>
    </div>
  );
}
