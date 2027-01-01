'use client';

import * as React from 'react';
import { toReactProps, type DomPartProps, type FieldParts, type ToggleParts } from '@monok-ui/dom';
import { CheckIcon } from './icons.js';
import { isShown } from '@monok-ui/adapters/react';

export function FieldLabel({ parts, label }: { parts: FieldParts; label: React.ReactNode }) {
  return isShown(label) ? <label {...toReactProps(parts.label)}>{label}</label> : null;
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
      {isShown(error) ? <span {...toReactProps(parts.error)}>{error}</span> : null}
      {isShown(description) ? <span {...toReactProps(parts.description)}>{description}</span> : null}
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
    <span {...toReactProps(parts.text)}>
      <FieldLabel parts={parts} label={label} />
      {isShown(description) ? <span {...toReactProps(parts.description)}>{description}</span> : null}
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
    <div {...toReactProps(part)}>
      {item.icon}
      <span data-scope="field" data-part="text">
        <span>{item.label}</span>
        {isShown(item.description) ? (
          <span data-scope="field" data-part="description">
            {item.description}
          </span>
        ) : null}
      </span>
      <span data-scope="select" data-part="check">
        {selected ? <CheckIcon /> : null}
      </span>
    </div>
  );
}
