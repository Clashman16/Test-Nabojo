"use client";

import { use, useId } from "react";
import { AdventureEditingContext } from "@/components/editor/AdventureEditingContext";
import { textIssueMessage } from "@/components/editor/textIssueMessages";
import { textOf } from "@/lib/adventure/text/AdventureTextFields";
import {
  type TextFieldRef,
  textFieldKey,
} from "@/lib/adventure/text/TextField";
import styles from "./EditableText.module.css";

interface EditableTextProps {
  readonly field: TextFieldRef;
  /** Name of the field for screen readers, e.g. "Texte de la scène". */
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
  const editing = use(AdventureEditingContext);
  const messageId = useId();
  if (editing === null) {
    throw new Error("EditableText must be inside an AdventureEditingContext");
  }
  const { adventure, issues, editText } = editing;
  const value = textOf(adventure, field);
  const issue = issues.get(textFieldKey(field));

  return (
    <div className={`${styles.wrapper} ${wrapperClassName}`}>
      <textarea
        className={`${styles.field} ${className} nodrag nopan nowheel`}
        value={value}
        aria-label={label}
        aria-invalid={issue !== undefined}
        aria-describedby={issue !== undefined ? messageId : undefined}
        spellCheck
        onChange={(event) => editText(field, event.target.value)}
      />
      {issue !== undefined && (
        <p
          id={messageId}
          className={`${styles.message} ${styles[messagePlacement]}`}
        >
          {textIssueMessage(issue)}
        </p>
      )}
    </div>
  );
}
