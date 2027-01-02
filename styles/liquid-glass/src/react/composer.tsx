"use client";

import { mergePartProps } from "@monok-ui/adapters/react";
import { formatFileSize } from "@monok-ui/ai";
import { useComposer, useFilePreview, type ComposerOptions } from "@monok-ui/ai/react";
import { ArrowUp, FileText, Plus, Square, X } from "lucide-react";
import { forwardRef, useImperativeHandle, type ForwardRefExoticComponent, type HTMLAttributes, type MouseEvent, type ReactNode, type RefAttributes } from "react";

import { MESSAGES } from "../shared/messages.js";
import { Button } from "./button.js";
import { Glass } from "./glass.js";
import { cx } from "./internal/cx.js";

export type ComposerLabels = Pick<
  typeof MESSAGES,
  "message" | "send" | "stop" | "attach" | "dropFiles" | "attachments" | "removeFile" | "rejectedType" | "rejectedSize" | "rejectedCount"
>;

export interface ComposerProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "children">, ComposerOptions {
  /** Shown while the field is empty. */
  placeholder?: string;
  /** Takes the focus when it appears. */
  autoFocus?: boolean;
  /** At the near end of its foot, after the button that attaches: a model to choose, a switch. */
  tools?: ReactNode;
  /** At the far end of its foot, before the button that sends. */
  trailing?: ReactNode;
  /** Replaces built-in text of this component. */
  labels?: Partial<ComposerLabels>;
}

function Attachment({ file, label, disabled, onRemove }: { file: File; label: string; disabled?: boolean; onRemove: () => void }) {
  const preview = useFilePreview(file);
  return (
    <li className="mk-glass-composer-file">
      {preview ? <img src={preview} alt="" /> : <FileText aria-hidden />}
      <span>
        <b>{file.name}</b>
        {/* The size is written the same on a server and in every browser. */}
        <small>{formatFileSize(file.size, "en")}</small>
      </span>
      <button type="button" aria-label={label} disabled={disabled} onClick={onRemove}>
        <X aria-hidden />
      </button>
    </li>
  );
}

/** Where a message is written: a pane of glass that grows with the text, with its files above and its buttons below. The ref is the text field's. */
export const Composer: ForwardRefExoticComponent<ComposerProps & RefAttributes<HTMLTextAreaElement>> = /* @__PURE__ */ forwardRef<
  HTMLTextAreaElement,
  ComposerProps
>(function Composer(props, ref) {
  const {
    value, defaultValue, onValueChange, files, defaultFiles, onFilesChange, onSend, onStop, busy, disabled, submitKey, attachable, accept,
    maxFiles, maxFileSize, onFilesReject, maxRows, placeholder, autoFocus, tools, trailing, labels, className, "aria-label": ariaLabel, ...rest
  } = props;
  const composer = useComposer({
    value, defaultValue, onValueChange, files, defaultFiles, onFilesChange, onSend, onStop, busy, disabled, submitKey, attachable, accept,
    maxFiles, maxFileSize, onFilesReject, maxRows,
  });
  useImperativeHandle(ref, () => composer.inputRef.current!);
  const label = { ...MESSAGES, ...labels };
  const turnedAway = { type: label.rejectedType, size: label.rejectedSize, count: label.rejectedCount };
  const stops = composer.action.type === "stop";

  const own = {
    ...composer.dropProps,
    // A press beside the text is a press on the field.
    onMouseDown: (event: MouseEvent<HTMLDivElement>) => {
      if ((event.target as Element).closest("button, a, input, select, textarea, [tabindex], .mk-glass-composer-files")) return;
      event.preventDefault();
      composer.inputRef.current?.focus();
    },
  };

  return (
    <Glass
      variant="regular"
      className={cx("mk-glass-composer", className)}
      data-dragging={composer.dragging ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      {...mergePartProps(own, rest)}
    >
      {composer.files.length > 0 ? (
        <ul className="mk-glass-composer-files" aria-label={label.attachments}>
          {composer.files.map((file, i) => (
            <Attachment key={`${file.name}-${file.size}-${file.lastModified}-${i}`} file={file} disabled={disabled} label={label.removeFile(file.name)} onRemove={() => composer.removeFile(i)} />
          ))}
        </ul>
      ) : null}
      <textarea ref={composer.inputRef} aria-label={ariaLabel ?? label.message} placeholder={placeholder ?? label.message} autoFocus={autoFocus} {...composer.inputProps} />
      <div role="status" className="mk-glass-composer-note">
        {composer.rejected.map(({ name, reason }, i) => <p key={i}>{turnedAway[reason](name)}</p>)}
      </div>
      <div className="mk-glass-composer-foot">
        {attachable ? (
          <>
            <input ref={composer.pickerRef} {...composer.pickerProps} />
            <Button size="md" icon={<Plus aria-hidden />} aria-label={label.attach} disabled={disabled} onClick={composer.openPicker} />
          </>
        ) : null}
        {tools}
        <span className="mk-glass-composer-gap" />
        {trailing}
        <Button
          size="md"
          variant="filled"
          className="mk-glass-composer-send"
          icon={stops ? <Square fill="currentColor" aria-hidden /> : <ArrowUp strokeWidth={2.5} aria-hidden />}
          aria-label={stops ? label.stop : label.send}
          // Not `disabled`, which would throw the focus away as an answer ends.
          aria-disabled={!composer.action.enabled || undefined}
          onClick={composer.press}
        />
      </div>
      {composer.dragging ? <div className="mk-glass-composer-drop" aria-hidden>{label.dropFiles}</div> : null}
    </Glass>
  );
});
