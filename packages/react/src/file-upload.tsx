'use client';

import * as React from 'react';
import { createFileUploadMachine, type RejectedFile } from '@monok-ui/core';
import { connectFileUpload, createFileStore, formatFileSize, toReactProps, writeFiles } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { CloseIcon, UploadIcon } from './internal/icons.js';
import { FieldLabel, FieldMessages } from './internal/parts.js';
import { isShown, mergePartProps, useFormReset, useMergedRef } from '@monok-ui/adapters/react';
import { useMachine } from './use-machine.js';

export interface FileUploadProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'accept' | 'type' | 'children' | 'readOnly'
  > {
  /** Called with all chosen files after every change. */
  onFilesChange?: (files: File[]) => void;
  /** Called with the files that were turned away, and why. */
  onReject?: (rejected: RejectedFile[]) => void;
  /** Accepted types, such as `.pdf` or `image/*`. */
  accept?: string[];
  /** Largest size of one file, in bytes. */
  maxSize?: number;
  /** How many files can be chosen. One by default. */
  maxFiles?: number;
  /** Visible label, linked to the field. */
  label?: React.ReactNode;
  /** Text inside the drop area. */
  children?: React.ReactNode;
  /** Help text below the field. */
  description?: React.ReactNode;
  /** Error text below the field. Files that were turned away are reported there on their own. */
  error?: React.ReactNode;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
}

export const FileUpload = React.forwardRef<HTMLInputElement, FileUploadProps>(function FileUpload(
  {
    id,
    onFilesChange,
    onReject,
    accept,
    maxSize,
    maxFiles = 1,
    label,
    children,
    description,
    error,
    invalid,
    disabled,
    required,
    name,
    className,
    style,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref
) {
  const generatedId = React.useId();
  const controlId = id ?? generatedId;
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const mergedRef = useMergedRef(ref, inputRef);
  const [store] = React.useState(createFileStore);
  const [rejected, setRejected] = React.useState<RejectedFile[]>([]);
  const { locale, messages, t } = useMonokI18n();
  const [snapshot, send, machine] = useMachine(createFileUploadMachine, {
    accept,
    maxSizeBytes: maxSize,
    maxFiles,
    disabled,
    onFilesChange: (files) => {
      setRejected([]);
      onFilesChange?.(store.get(files));
    },
    onReject: (files) => {
      setRejected(files);
      onReject?.(files);
    },
  });
  const reasons = { type: 'fileWrongType', size: 'fileTooLarge', count: 'tooManyFiles' } as const;
  const problem = rejected[0] ? t(reasons[rejected[0].reason], { label: rejected[0].name }) : null;
  const message = isShown(error) ? error : problem;
  const parts = connectFileUpload(controlId, snapshot, send, store, {
    name,
    accept,
    required,
    invalid,
    multiple: maxFiles > 1,
    removeLabel: (file) => t('removeItem', { label: file }),
    hasLabel: isShown(label),
    hasDescription: isShown(description),
    hasError: isShown(message),
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
  });

  const { files } = snapshot;
  React.useEffect(() => {
    // React can run this effect after the next file was added, so `files` may be out of date here.
    const current = machine.getSnapshot().files;
    store.keep(current);
    writeFiles(inputRef.current, store.get(current));
  }, [store, machine, files, rejected]);
  useFormReset(inputRef, () => {
    setRejected([]);
    send({ type: 'CLEAR' });
  });

  return (
    <div {...toReactProps(parts.root)} className={className} style={style}>
      <FieldLabel parts={parts} label={label} />
      <label {...toReactProps(parts.dropzone)}>
        <input {...mergePartProps(toReactProps(parts.input), rest)} ref={mergedRef} />
        <UploadIcon />
        <span>{children ?? (<><strong>{messages.chooseFiles}</strong> {messages.dropFiles}</>)}</span>
      </label>
      {files.length > 0 ? (
        <ul {...toReactProps(parts.list)}>
          {files.map((file) => (
            <li key={file.id} data-scope="file-upload" data-part="item">
              <span data-scope="file-upload" data-part="name">{file.name}</span>
              <span data-scope="file-upload" data-part="size">{formatFileSize(file.size, locale)}</span>
              <button {...toReactProps(parts.getRemove(file))}>
                <CloseIcon />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <FieldMessages parts={parts} error={message} description={description} />
    </div>
  );
});
