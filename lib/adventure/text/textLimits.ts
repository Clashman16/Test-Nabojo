import type { TextFieldKind } from "@/lib/adventure/text/TextField";

export interface TextLimit {
  /** Most characters, line breaks included. */
  readonly maxLength: number;
  /** Most lines: 1 means no line break. */
  readonly maxLines: number;
}

/**
 * Limits of each text (R14), calibrated so that a text fits its field:
 * a scene title on 1 line, a scene text on 5 lines, a choice on 2 lines of its label.
 */
export const TEXT_LIMITS: Readonly<Record<TextFieldKind, TextLimit>> = {
  adventureTitle: { maxLength: 50, maxLines: 1 },
  sceneTitle: { maxLength: 28, maxLines: 1 },
  sceneText: { maxLength: 160, maxLines: 5 },
  choiceText: { maxLength: 45, maxLines: 1 },
};
