"use client";

import { type KeyboardEvent, use, useId } from "react";
import { AdventureEditingContext } from "@/components/editor/AdventureEditingContext";
import { useI18n } from "@/components/i18n/I18nContext";
import { textIssueMessage } from "@/lib/i18n/describe";
import { textOf } from "@/lib/adventure/text/AdventureTextFields";
import {
  type TextFieldRef,
  textFieldKey,
} from "@/lib/adventure/text/TextField";
import { TEXT_LIMITS } from "@/lib/adventure/text/textLimits";
import styles from "./EditableText.module.css";

interface EditableTextProps {
  readonly field: TextFieldRef;
  /** Name of the field for screen readers, e.g. "Scene text". */
  readonly label: string;
  /** Classes of the field itself (font, size). */
  readonly className?: string;
  /** Classes of the wrapper (place in the card). */
  readonly wrapperClassName?: string;
  /** "below": message under the field; "bubble": message floating under it (small labels). */
  readonly messagePlacement?: "below" | "bubble";
}

/**
 * Multi-line field of one text of the adventure, with the message of its problem.
 * Its text comes from the editor: the graph is not rebuilt while the author types.
 * The "nodrag nopan nowheel" classes tell React Flow to leave the mouse to the field:
 * selecting text selects it instead of moving the view, the wheel scrolls the field.
 */
export function EditableText({
  field,
  label,
  className = "",
  wrapperClassName = "",
  messagePlacement = "below",
}: EditableTextProps) {
  const { messages } = useI18n();
  const editing = use(AdventureEditingContext);
  const messageId = useId();
  if (editing === null) {
    throw new Error("EditableText must be inside an AdventureEditingContext");
  }
  const { adventure, issues, editText } = editing;
  const value = textOf(adventure, field);
  const issue = issues.get(textFieldKey(field));
  const { maxLength, maxLines } = TEXT_LIMITS[field.kind];

  // A one-line field: Enter adds no line break
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (maxLines === 1 && event.key === "Enter") {
      event.preventDefault();
    }
  };

  return (
    <div className={`${styles.wrapper} ${wrapperClassName}`}>
      <textarea
        className={`${styles.field} ${className} nodrag nopan nowheel`}
        value={value}
        aria-label={label}
        aria-invalid={issue !== undefined}
        aria-describedby={issue !== undefined ? messageId : undefined}
        maxLength={maxLength}
        spellCheck
        onKeyDown={handleKeyDown}
        onChange={(event) => editText(field, event.target.value)}
      />
      {issue !== undefined && (
        <p
          id={messageId}
          className={`${styles.message} ${styles[messagePlacement]}`}
        >
          {textIssueMessage(issue, messages)}
        </p>
      )}
    </div>
  );
}
